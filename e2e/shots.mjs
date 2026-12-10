// Screenshots of every recorder state, for design review. Usage: node e2e/shots.mjs <out-dir>
import { chromium } from "@playwright/test";
const BASE = process.env.BASE_URL ?? "http://localhost:3210/";
const out = process.argv[2];
const b = await chromium.launch({ channel: "chrome", args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
for (const [name, width, height] of [["laptop", 1366, 640], ["wide", 1440, 900], ["tablet", 768, 1024], ["small", 360, 640]]) {
  const c = await b.newContext({ viewport: { width, height } });
  const p = await c.newPage();
  await p.goto(BASE); await p.waitForTimeout(1200);
  await p.addStyleTag({ content: "nextjs-portal{display:none}" });
  const shot = (s, fullPage = false) => p.screenshot({ path: `${out}/${name}-${s}.png`, fullPage });
  await shot("1-home", true); 
  await p.getByRole("button", { name: /^Change/ }).click();
  if (!(await p.getByLabel("Camera", { exact: true }).isChecked())) await p.getByLabel("Camera", { exact: true }).check();
  await shot("1b-camera");
  await p.getByRole("button", { name: "Start recording" }).click();
  await p.getByRole("button", { name: "Cancel" }).waitFor(); await shot("2-countdown");
  await p.getByRole("button", { name: "Stop and save" }).waitFor({ timeout: 15000 });
  await p.waitForTimeout(9000); await shot("3-live", true);
  await p.getByRole("button", { name: "Stop and save" }).click();
  await p.getByText(/^Recording saved/).waitFor(); await p.waitForTimeout(2500); await shot("4-review", true);
  for (let i = 0; i < 2; i++) { await p.getByRole("slider", { name: "Trim the start" }).press("Shift+ArrowRight"); await p.getByRole("slider", { name: "Trim the end" }).press("Shift+ArrowLeft"); }
  await p.waitForTimeout(400); await shot("4b-trim");
  await p.getByRole("button", { name: /^Download/ }).click();
  await p.getByRole("link", { name: /Download again/ }).waitFor({ timeout: 40000 }); await p.waitForTimeout(800); await shot("5-ready", true);
  await p.getByRole("button", { name: "New recording" }).click(); await p.waitForTimeout(1500); await shot("6-saved", true);
  await c.close();
}
const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage();
await p.addInitScript(() => { MediaDevices.prototype.getDisplayMedia = undefined; });
await p.goto(BASE); await p.waitForTimeout(1200); await p.addStyleTag({ content: "nextjs-portal{display:none}" });
await p.screenshot({ path: `${out}/phone.png`, fullPage: true });
await b.close();
