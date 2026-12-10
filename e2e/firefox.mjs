// The real recorder in Firefox, with fake devices. Usage: node e2e/firefox.mjs [base-url]
import { firefox } from "@playwright/test";
import { execFileSync } from "node:child_process";
const b = await firefox.launch({ firefoxUserPrefs: { "media.navigator.permission.disabled": true, "media.navigator.streams.fake": true, "media.autoplay.default": 0 } });
const p = await b.newPage({ viewport: { width: 1366, height: 700 } });
p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
p.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(m.type(), m.text().slice(0, 200)));
await p.goto(process.argv[2] ?? "http://localhost:3211/");
await p.waitForTimeout(1000);
console.log("computer sound offered:", await p.getByLabel("Computer sound").isEnabled());
await p.getByRole("button", { name: "Start recording" }).click();
await p.getByRole("button", { name: "Stop and save" }).waitFor({ timeout: 15000 });
await p.waitForTimeout(6000);
await p.getByRole("button", { name: "Stop and save" }).click();
await p.getByText(/^Recording saved/).waitFor();
const [d] = await Promise.all([p.waitForEvent("download", { timeout: 60000 }), p.getByRole("button", { name: "Download MP4" }).click()]);
console.log(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,width,height,duration", "-of", "compact", await d.path()]).toString());
await b.close();
