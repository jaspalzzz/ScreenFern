// Freezes or overloads the browser during a webcam recording, then measures how far the sound has slipped.
// Chrome's pretend microphone beeps on the real clock, so each beep shows where the sound has got to.
// Usage: BASE_URL=... node e2e/drift.mjs <none|renderer|audio|gpu|busy> [folder]
import { chromium } from "@playwright/test";
import { execFileSync, spawn } from "node:child_process";
const [, , mode = "none", dir = "."] = process.argv;
const b = await chromium.launch({ channel: "chrome", args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const p = await b.newPage({ viewport: { width: 1366, height: 640 } });
const cdp = await b.newBrowserCDPSession();
const pids = async (match) => {
  const { processInfo } = await cdp.send("SystemInfo.getProcessInfo");
  return processInfo.filter((x) => match.test(x.type)).map((x) => x.id);
};
await p.goto((process.env.BASE_URL ?? "http://localhost:3210") + "/webcam-recorder/");
await p.getByRole("button", { name: "Turn on camera" }).click();
await p.getByRole("button", { name: "Start recording" }).click();
await p.getByRole("button", { name: "Stop and save" }).waitFor({ timeout: 15000 });
await p.waitForTimeout(8000);
if (mode === "busy") {
  const burners = Array.from({ length: 24 }, () => spawn("yes", [], { stdio: "ignore" }));
  await p.waitForTimeout(8000);
  burners.forEach((x) => x.kill());
} else if (mode !== "none") {
  const ids = await pids({ renderer: /renderer/, audio: /audio/i, gpu: /GPU/ }[mode]);
  ids.forEach((id) => process.kill(id, "SIGSTOP"));
  await new Promise((r) => setTimeout(r, 2000));
  ids.forEach((id) => process.kill(id, "SIGCONT"));
}
await p.waitForTimeout(8000);
await p.getByRole("button", { name: "Stop and save" }).click();
await p.getByRole("button", { name: /Download MP4/ }).or(p.getByRole("link", { name: /Download MP4/ })).first().waitFor({ timeout: 60000 });
const raw = await p.evaluate(async () => {
  const find = async (d) => { for await (const [n, h] of d.entries()) { if (h.kind === "directory") { const f = await find(h); if (f) return f; } else if (/^screen\./.test(n)) return h; } };
  const f = await (await find(await navigator.storage.getDirectory())).getFile();
  return new Promise((r) => { const x = new FileReader(); x.onload = () => r(x.result.split(",")[1]); x.readAsDataURL(f); });
});
const { writeFileSync } = await import("node:fs");
const file = `${dir}/${mode}.webm`;
writeFileSync(file, Buffer.from(raw, "base64"));
const [d] = await Promise.all([p.waitForEvent("download"), p.getByRole("link", { name: /Download MP4/ }).or(p.getByRole("button", { name: /Download MP4/ })).first().click()]);
await d.saveAs(`${dir}/${mode}.mp4`);
await b.close();
for (const f of [file, `${dir}/${mode}.mp4`]) {
  const t = (s) => execFileSync("ffprobe", ["-v", "error", "-select_streams", s, "-show_entries", "packet=pts_time", "-of", "csv=p=0", f]).toString().split("\n").map(Number.parseFloat).filter(Number.isFinite);
  const [v, a] = [t("v"), t("a")];
  const gap = (x) => { let w = 0, at = 0; for (let i = 1; i < x.length; i++) if (x[i] - x[i - 1] > w) { w = x[i] - x[i - 1]; at = x[i]; } return `${w.toFixed(3)}@${at.toFixed(2)}`; };
  // As a player decodes it, with any gaps in time filled by silence.
  const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", f, "-vn", "-af", "aresample=async=1000:first_pts=0", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], { maxBuffer: 1e9 });
  const beeps = []; let last = -1e9;
  for (let i = 0; i * 2 < pcm.length; i++) if (Math.abs(pcm.readInt16LE(i * 2)) > 1500) { if (i - last > 800) beeps.push(i / 8000); last = i; }
  console.log(mode, f.split(".").pop(), "| picture", v[0], "to", v.at(-1), "gap", gap(v), "| sound", a[0], "to", a.at(-1), "gap", gap(a), "| beeps", beeps.map((x) => x.toFixed(2)).join(" "));
}
