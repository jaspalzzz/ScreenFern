// Times joining a camera bubble onto a screen recording. Usage: node e2e/bubble-speed.mjs screen.mp4 camera.mp4
import { chromium } from "@playwright/test";
const [screen, camera] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome", headless: false });
const page = await browser.newPage();
await page.goto("http://localhost:3210/lab/");
await page.waitForFunction(() => window.lab);
await page.evaluate(() => document.body.insertAdjacentHTML("beforeend", '<input id="f" type="file" multiple>'));
await page.setInputFiles("#f", [screen, camera]);
for (let i = 0; i < 2; i++) console.log(JSON.stringify(await page.evaluate(() => { const [a, b] = document.querySelector("#f").files; return window.lab.timeBubble(a, b); })));
await browser.close();
