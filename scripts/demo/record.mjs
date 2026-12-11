// Records the real site for the home page's demo video. Usage: node scripts/demo/record.mjs <out-dir>
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const BASE = process.env.BASE_URL ?? "http://localhost:3211/";
const out = resolve(process.argv[2]);
const SIZE = { width: 1536, height: 864 };
/** Makes the page bigger, as if on a 1280-pixel screen, so that it can be read in the video. */
const ZOOM = 1.2;

// A voice of sorts, so that ScreenFern hears the microphone.
mkdirSync(out, { recursive: true });
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.5:duration=30", "-ar", "48000", `${out}/voice.wav`]);

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-fake-device-for-media-stream", `--use-file-for-fake-audio-capture=${out}/voice.wav`, "--auto-select-tab-capture-source-by-title=Repotting a fern", "--autoplay-policy=no-user-gesture-required"],
});
const context = await browser.newContext({ viewport: SIZE, permissions: ["microphone", "camera"] });
await context.addInitScript(() => localStorage.setItem("screenfern-sources", JSON.stringify({ microphone: false, computerSound: true, camera: false })));

// A pointer people can see: the real one is never in a capture of the page.
await context.addInitScript((zoom) => {
  addEventListener("DOMContentLoaded", () => {
    const pointer = document.createElement("div");
    pointer.style.cssText = "position:fixed;left:0;top:0;z-index:99999;pointer-events:none;transform:translate(760px,800px);width:34px;height:34px";
    pointer.innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M4 2l15 12h-7.5l4 7.5-3 1.500-4-7.500L4 20z" fill="#0e0e0e" stroke="#fff" stroke-width="1.500"/></svg>';
    if (location.protocol.startsWith("http")) document.documentElement.style.zoom = zoom;
    else return;
    pointer.style.zoom = 1 / zoom;
    document.documentElement.append(pointer);
    addEventListener("mousemove", (e) => (pointer.style.transform = `translate(${e.clientX - 5}px,${e.clientY - 3}px)`), true);
    addEventListener("mousedown", (e) => {
      const ring = document.createElement("div");
      ring.style.cssText = `position:fixed;z-index:99998;pointer-events:none;left:${e.clientX - 30}px;top:${e.clientY - 30}px;width:60px;height:60px;border-radius:50%;border:5px solid #0e0e0e;background:#ffffff88`;
      ring.style.zoom = 1 / zoom;
      document.documentElement.append(ring);
      ring.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(1.200)", opacity: 0 }], { duration: 500 }).onfinish = () => ring.remove();
    }, true);
  });
}, ZOOM);

let shot = null;
async function film(page) {
  const cdp = await context.newCDPSession(page);
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    void cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    if (shot?.page === page) shot.frames.push({ data, at: metadata.timestamp });
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 95, maxWidth: 1536, maxHeight: 864 });
}
/** Films `page` while `action` runs. */
async function take(name, page, action) {
  shot = { page, frames: [] };
  const still = (await page.screenshot({ type: "jpeg", quality: 95 })).toString("base64");
  const from = Date.now() / 1000;
  shot.frames.push({ data: still, at: from });
  await action();
  const to = Date.now() / 1000;
  const frames = shot.frames.filter((f) => f.at >= from && f.at <= to).sort((a, b) => a.at - b.at);
  shot = null;
  const dir = `${out}/${name}`;
  mkdirSync(dir, { recursive: true });
  let list = "";
  frames.forEach(({ data, at }, i) => {
    const file = `${dir}/${String(i).padStart(4, "0")}.jpg`;
    writeFileSync(file, Buffer.from(data, "base64"));
    list += `file '${file}'\nduration ${((frames[i + 1]?.at ?? to) - at).toFixed(4)}\n`;
  });
  list += `file '${dir}/${String(frames.length - 1).padStart(4, "0")}.jpg'\n`;
  writeFileSync(`${dir}/list.txt`, list);
  console.log(name, (to - from).toFixed(1), "s", frames.length, "frames");
}

const places = new WeakMap();
async function glide(page, target, click = true) {
  const box = await target.boundingBox();
  const to = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const from = places.get(page) ?? { x: 760, y: 800 };
  const steps = 32;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const ease = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    await page.mouse.move(from.x + (to.x - from.x) * ease, from.y + (to.y - from.y) * ease);
    await page.waitForTimeout(16);
  }
  places.set(page, to);
  await page.waitForTimeout(200);
  if (click) await page.mouse.click(to.x, to.y);
}

const sample = await context.newPage();
await sample.goto(pathToFileURL(resolve("scripts/demo/sample.html")).href);
const site = await context.newPage();
await site.goto(BASE);
await site.waitForTimeout(1500);
await film(site);
await film(sample);
const button = (name) => site.getByRole("button", { name });

await take("1-open", site, async () => {
  await site.waitForTimeout(1600);
  await glide(site, site.locator("label").filter({ hasText: "Microphone" }));
  await site.waitForTimeout(1100);
});
await take("2-start", site, async () => {
  await glide(site, button("Start recording"));
  await site.waitForTimeout(350);
});
await button("Cancel").waitFor({ timeout: 10_000 });
await take("3-countdown", site, async () => {
  await button("Cancel").waitFor({ state: "hidden" });
});
await button("Stop and save").waitFor({ timeout: 15_000 });
await take("4-show", sample, async () => {
  await sample.waitForTimeout(600);
  for (let page = 1; page <= 3; page++) {
    await sample.evaluate((n) => new Promise((done) => {
      const [from, to, begin] = [scrollY, n * innerHeight, performance.now()];
      const step = (now) => {
        const t = Math.min(1, (now - begin) / 700);
        scrollTo(0, from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2));
        if (t < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    }), page);
    await sample.waitForTimeout(850);
  }
});
await take("5-stop", site, async () => {
  await site.waitForTimeout(2000);
  await glide(site, button("Stop and save"));
  await site.waitForTimeout(250);
});
await site.getByText(/^Recording saved/).waitFor();
await site.waitForTimeout(800);
await take("6-saved", site, async () => {
  await site.waitForTimeout(1700);
  // The big one on the picture.
  await glide(site, site.locator('video[aria-label="Your recording"]'));
  await site.waitForTimeout(5000);
});
await take("7-download", site, async () => {
  const link = site.getByRole("link", { name: /Download MP4/ }).first();
  await link.scrollIntoViewIfNeeded();
  await site.waitForTimeout(400);
  await glide(site, link);
  await site.waitForTimeout(2200);
});
await browser.close();
