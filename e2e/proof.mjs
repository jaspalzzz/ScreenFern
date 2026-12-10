// Proof tests for the recorder. Usage: node e2e/proof.mjs <record|crash|camera> <mimeType> [seconds]
// Needs the dev server on :3210. Uses the installed Google Chrome (real H.264 and AAC encoders).
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [mode = "record", mimeType, seconds = "15"] = process.argv.slice(2);
const profile = mkdtempSync(join(tmpdir(), "sf-proof-"));
const out = process.env.PROOF_OUT ?? join(tmpdir(), "sf-proof-out");
mkdirSync(out, { recursive: true });

async function launch() {
  const context = await chromium.launchPersistentContext(profile, {
    channel: process.env.PROOF_CHANNEL ?? "chrome",
    headless: process.env.HEADED !== "1",
    acceptDownloads: true,
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      `--auto-select-tab-capture-source-by-title=${mode === "hidden" ? "SF target" : "ScreenFern lab"}`,
      "--autoplay-policy=no-user-gesture-required",
    ],
  });
  const page = context.pages()[0] ?? (await context.newPage());
  page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  page.on("console", (m) => m.type() === "error" && console.log("CONSOLE", m.text()));
  await page.goto("http://localhost:3210/lab/");
  await page.waitForFunction(() => window.lab);
  return { context, page };
}

async function save(page, name, ...args) {
  const [download] = await Promise.all([page.waitForEvent("download"), page.evaluate((a) => window.lab.download(...a), args)]);
  const path = join(out, name);
  await download.saveAs(path);
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration,format_name,size:stream=codec_name,codec_type,width,height,avg_frame_rate,duration", "-of", "json", path]).toString());
  console.log(name, JSON.stringify(probe));
  return path;
}

let { context, page } = await launch();
console.log("chrome", context.browser()?.version() ?? (await page.evaluate(() => navigator.userAgent.match(/Chrome\/\S+/)?.[0])));
console.log("support", JSON.stringify(await page.evaluate(() => window.lab.support())));
await page.mouse.click(5, 5);
let target = page;
if (mode === "hidden") {
  target = await context.newPage();
  await target.goto("http://localhost:3210/lab/");
  await target.waitForFunction(() => window.lab);
  await target.evaluate(() => (document.title = "SF target"));
  await target.mouse.click(5, 5);
  await page.bringToFront();
}
await target.evaluate(() => window.lab.startSyncPattern());
const started = await page.evaluate((o) => window.lab.start(o), { microphone: mode === "crash" || mode === "camera", camera: mode === "camera", computerSound: true, mimeType });
console.log("captured", JSON.stringify(started.captured));
if (mode === "hidden") {
  await target.bringToFront();
  await target.waitForTimeout(500);
  console.log("recorder tab is", await page.evaluate(() => document.visibilityState));
}
await new Promise((r) => setTimeout(r, Number(seconds) * 1000));
const tag = `${mode}-${(mimeType ?? "auto").replace(/\W+/g, "_")}`;

let manifest;
if (mode === "crash") {
  const saved = await page.evaluate(() => window.lab.state.savedBytes);
  execFileSync("pkill", ["-9", "-f", profile]);
  console.log(`killed Chrome after ${seconds}s; ${saved} bytes reported saved`);
  await new Promise((r) => setTimeout(r, 2000));
  ({ context, page } = await launch());
  const left = await page.evaluate(() => window.lab.unfinished());
  console.log("recovered list", JSON.stringify(left.map((m) => m.sources)));
  manifest = left[0];
} else {
  manifest = await page.evaluate(() => window.lab.stop());
}
console.log("manifest", JSON.stringify(manifest.sources), "errors", JSON.stringify(await page.evaluate(() => window.lab.state.errors)));
for (const s of manifest.sources) await save(page, `${tag}-${s.fileName}`, manifest.id, s.fileName);
try {
  console.log("export", JSON.stringify(await page.evaluate((m) => window.lab.export(m), manifest)));
  await save(page, `${tag}-export.mp4`);
} catch (e) {
  console.log("EXPORT FAILED", e.message.split("\n")[0]);
}
await context.close();
