// Takes the pictures in public/guides from the real site. Usage: BASE_URL=http://localhost:3211/ node e2e/guide-pictures.mjs
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3210/";
const b = await chromium.launch({ channel: "chrome", args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const p = await (await b.newContext({ viewport: { width: 860, height: 900 }, deviceScaleFactor: 2 })).newPage();
// Keep the development badge out of the pictures.
await p.addInitScript(() => {
  addEventListener("DOMContentLoaded", () => document.head.append(Object.assign(document.createElement("style"), { textContent: "nextjs-portal{display:none}" })));
});
// Chrome makes the WebP itself, so nothing else needs installing.
const take = async (name, target) => {
  const png = (await target.screenshot()).toString("base64");
  const webp = await p.evaluate(async (data) => {
    const picture = new Image();
    picture.src = `data:image/png;base64,${data}`;
    await picture.decode();
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [picture.width, picture.height];
    canvas.getContext("2d").drawImage(picture, 0, 0);
    return canvas.toDataURL("image/webp", 0.85).split(",")[1];
  }, png);
  writeFileSync(`public/guides/${name}.webp`, Buffer.from(webp, "base64"));
};

await p.goto(BASE);
await p.waitForTimeout(1500);
// Computer sound starts off; the pictures show it on.
const computerSound = p.getByLabel("Computer sound");
if (!(await computerSound.isChecked())) await computerSound.check();
await p.evaluate(() => document.activeElement?.blur());
await p.mouse.move(0, 0);
await p.waitForTimeout(600);
await take("start", p.locator("[data-start]"));

await p.evaluate(() => {
  const real = MediaDevices.prototype.getDisplayMedia;
  MediaDevices.prototype.getDisplayMedia = async function (options) {
    return real.call(this, { ...options, audio: false });
  };
});
await p.getByRole("button", { name: "Start recording" }).click();
await p.getByRole("alert").getByText("isn't being shared").waitFor();
await take("no-sound", p.locator("[data-start]"));

await p.setViewportSize({ width: 640, height: 900 });
await p.goto(BASE);
await p.getByLabel("Camera", { exact: true }).check();
await p.getByRole("button", { name: "Start recording" }).click();
await p.getByRole("button", { name: "Stop and save" }).waitFor({ timeout: 15_000 });
await p.waitForTimeout(2500);
await p.getByRole("button", { name: "Stop and save" }).click();
await take("camera", p.locator('section[aria-labelledby="camera-options"]'));
await b.close();
