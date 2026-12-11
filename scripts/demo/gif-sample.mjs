// Remakes the sample GIF on the GIF page with ScreenFern itself, and prints the sizes the page quotes.
// Usage: node scripts/demo/gif-sample.mjs <dir>
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3211/";
const out = resolve(process.argv[2]);
const SECONDS = 6.6;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(BASE);
await page.waitForTimeout(1500);

const frames = [];
const cdp = await page.context().newCDPSession(page);
cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
  frames.push({ data, at: metadata.timestamp });
  void cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
});
const from = Date.now() / 1000;
frames.push({ data: (await page.screenshot({ type: "jpeg", quality: 95 })).toString("base64"), at: from });
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 95 });
await page.waitForTimeout(1200);
await page.getByLabel("Camera", { exact: true }).check();
for (const shape of ["Rounded", "Wide", "Circle"]) {
  await page.waitForTimeout(1100);
  await page.locator("label").filter({ hasText: shape }).click();
}
await page.waitForTimeout(Math.max(0, 1000 * (from + SECONDS) - Date.now()));
const kept = frames.filter((f) => f.at >= from && f.at < from + SECONDS).sort((a, b) => a.at - b.at);
let list = "";
kept.forEach(({ data, at }, i) => {
  writeFileSync(`${out}/${i}.jpg`, Buffer.from(data, "base64"));
  list += `file '${out}/${i}.jpg'\nduration ${((kept[i + 1]?.at ?? from + SECONDS) - at).toFixed(4)}\n`;
});
writeFileSync(`${out}/list.txt`, `${list}file '${out}/${kept.length - 1}.jpg'\n`);
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${out}/list.txt`, "-vf", "fps=30,tpad=stop_mode=clone:stop_duration=3,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-t", String(SECONDS), "-c:v", "libx264", "-crf", "16", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", `${out}/clip.mp4`]);

await page.goto(`${BASE}video-to-gif/`);
await page.getByLabel("Video", { exact: true }).setInputFiles(`${out}/clip.mp4`);
for (const size of ["Small", "Medium", "Large"]) {
  for (const speed of ["Normal", "Smooth"]) {
    await page.waitForTimeout(800);
    await page.getByLabel(size).check();
    await page.getByLabel(speed).check();
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download GIF" }).click()]);
    const file = `${out}/${size}-${speed}.gif`;
    await download.saveAs(file);
    console.log(size, speed, await page.getByRole("link", { name: /Download again/ }).textContent(), statSync(file).size);
  }
}
await browser.close();
