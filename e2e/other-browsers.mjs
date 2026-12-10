// Checks Firefox and WebKit: what they support, and a short fake-device recording where possible.
import { firefox, webkit } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
const out = process.env.PROOF_OUT ?? tmpdir();
for (const [name, type, options] of [
  ["firefox", firefox, { firefoxUserPrefs: { "media.navigator.permission.disabled": true, "media.navigator.streams.fake": true, "media.getdisplaymedia.enabled": true, "media.autoplay.default": 0 } }],
  ["webkit", webkit, {}],
]) {
  console.log("#####", name);
  let browser;
  try {
    browser = await type.launch(options);
    console.log("version", browser.version());
    const page = await browser.newPage({ acceptDownloads: true });
    await page.goto("http://localhost:3210/lab/");
    await page.waitForFunction(() => window.lab);
    console.log(JSON.stringify(await page.evaluate(() => window.lab.support())));
    console.log("formats", JSON.stringify(await page.evaluate(() => ["video/webm;codecs=avc1,opus", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/mp4;codecs=avc1,mp4a.40.2"].filter((t) => window.MediaRecorder?.isTypeSupported(t)))));
    await page.evaluate(() => document.addEventListener("click", () => (window.started = window.lab.start({ microphone: true, camera: false, computerSound: true })), { once: true }));
    await page.mouse.click(5, 5);
    console.log("captured", JSON.stringify(await page.evaluate(() => Promise.race([window.started, new Promise((_, j) => setTimeout(() => j(new Error("picker did not open")), 8000))]))));
    await page.waitForTimeout(8000);
    const manifest = await page.evaluate(() => window.lab.stop());
    console.log("stopped", JSON.stringify(manifest.sources), JSON.stringify(await page.evaluate(() => window.lab.state)));
    console.log("export", JSON.stringify(await page.evaluate((m) => window.lab.export(m), manifest)));
    const [d] = await Promise.all([page.waitForEvent("download"), page.evaluate(() => window.lab.download())]);
    await d.saveAs(join(out, `${name}.mp4`));
    console.log(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,width,height,duration", "-of", "compact", join(out, `${name}.mp4`)]).toString());
  } catch (e) { console.log("FAILED", e.message.split("\n").slice(0, 2).join(" ")); }
  await browser?.close();
}
