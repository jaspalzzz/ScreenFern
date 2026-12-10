// Records for a long time with the camera on, then downloads the MP4 and checks it.
// Usage: BASE_URL=... node e2e/long.mjs <minutes>
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
process.title = "screenfern-long-test";
const minutes = Number(process.argv[2] ?? 30);
const say = (...a) => console.log(new Date().toTimeString().slice(0, 8), ...a);
// A normal profile: the private windows Playwright opens by default only hold about 500 MB.
const profile = mkdtempSync(join(tmpdir(), "screenfern-long-"));
const b = await chromium.launchPersistentContext(profile, { viewport: { width: 1366, height: 640 }, channel: "chrome", args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const p = await b.newPage();
p.on("pageerror", (e) => say("PAGE ERROR", e.message));
p.on("console", (m) => ["error", "warning"].includes(m.type()) && say("CONSOLE", m.text()));
const cdp = await b.browser().newBrowserCDPSession();
/** Memory of each Chrome process this test started, in MB. */
const memory = async () => {
  const { processInfo } = await cdp.send("SystemInfo.getProcessInfo");
  const used = {};
  for (const { id, type } of processInfo) {
    try { used[type] = (used[type] ?? 0) + Math.round(Number(execFileSync("ps", ["-o", "rss=", "-p", String(id)]).toString()) / 1024); } catch { /* it has just ended */ }
  }
  return JSON.stringify(used);
};
await p.goto(process.env.BASE_URL ?? "http://localhost:3210/");
await p.getByRole("button", { name: /^Change/ }).click();
await p.getByLabel("Camera", { exact: true }).check();
await p.getByRole("button", { name: "Start recording" }).click();
await p.getByRole("button", { name: "Stop and save" }).waitFor({ timeout: 15000 });
const began = Date.now();
say(`recording for ${minutes} minutes`);
for (let next = 0; next < minutes; next += 5) {
  const wait = began + Math.min(next + 5, minutes) * 60000 - Date.now();
  await p.waitForTimeout(Math.max(0, wait));
  if (!(await p.getByRole("timer").isVisible())) { say("RECORDING ENDED EARLY", await p.locator("main").innerText()); process.exit(1); }
  say(await p.getByRole("timer").textContent(), await p.getByText(/^Saved to this/).textContent(), await memory());
}
const recorded = (Date.now() - began) / 1000;
let t = Date.now();
await p.getByRole("button", { name: "Stop and save" }).click();
await p.getByText(/^Recording saved/).waitFor({ timeout: 120000 });
say("saved in", (Date.now() - t) / 1000, "s:", await p.getByText(/^Recording saved/).textContent());
t = Date.now();
await p.getByRole("slider", { name: "Trim the start" }).and(p.locator('[aria-disabled="false"]')).waitFor({ timeout: 300000 });
say("ready to play in", (Date.now() - t) / 1000, "s");
await p.getByRole("slider", { name: "Place in the recording" }).fill(String(Math.floor(recorded * 0.9)));
t = Date.now();
await p.waitForFunction(() => [...document.querySelectorAll('video[aria-label^="Your"]')].every((v) => !v.seeking && v.readyState >= 2), null, { timeout: 60000 });
say("jumped to 90% in", (Date.now() - t) / 1000, "s:", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('video[aria-label^="Your"]')].map((v) => v.currentTime))));
t = Date.now();
const watch = setInterval(async () => say("making the MP4", await p.getByRole("progressbar").getAttribute("aria-valuenow", { timeout: 2000 }).catch(() => "-"), "%", await memory()), 120000);
const [d] = await Promise.all([p.waitForEvent("download", { timeout: 3 * 3600000 }), p.getByRole("button", { name: "Download MP4" }).click()]);
clearInterval(watch);
const file = await d.path();
say("MP4 made and downloaded in", Math.round((Date.now() - t) / 1000), "s", await memory());
const probe = (...a) => execFileSync("ffprobe", ["-v", "error", ...a, file], { maxBuffer: 1e9 }).toString();
say(probe("-show_entries", "stream=codec_name,duration,avg_frame_rate,nb_frames:format=duration,size", "-of", "compact"));
for (const s of ["v", "a"]) {
  const times = probe("-select_streams", s, "-show_entries", "packet=pts_time", "-of", "csv=p=0").split("\n").map(Number.parseFloat).filter(Number.isFinite).sort((x, y) => x - y);
  let worst = 0, at = 0;
  const long = [];
  for (let i = 1; i < times.length; i++) {
    if (times[i] - times[i - 1] > 0.4) long.push(`${(times[i] - times[i - 1]).toFixed(2)} at ${times[i].toFixed(0)}`);
    if (times[i] - times[i - 1] > worst) { worst = times[i] - times[i - 1]; at = times[i]; }
  }
  say(s === "v" ? "picture" : "sound", "biggest gap", worst.toFixed(3), "s at", at.toFixed(1), "s; ends at", times.at(-1), `; gaps over 0.4 s: ${long.join(", ") || "none"}`);
}
try { execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "null", "-"], { stdio: ["ignore", "ignore", "pipe"] }); say("plays from start to finish"); } catch (e) { say("DAMAGED", String(e.stderr).slice(0, 500)); }
await b.close();
rmSync(profile, { recursive: true, force: true });
say("DONE");
