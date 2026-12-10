// Records a real tab while the recorder tab is hidden, in stock Chrome with no test-tool overrides
// (Playwright forces tabs to count as visible, which would hide the problem being tested).
// Usage: node e2e/hidden.mjs [seconds] [width] [height]
import { spawn } from "node:child_process";
import { mkdtempSync, existsSync, renameSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [seconds = "60", width = "1280", height = "800"] = process.argv.slice(2);
const out = process.env.PROOF_OUT ?? join(tmpdir(), "sf-proof-out");
mkdirSync(out, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), "sf-hidden-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PORT = 9377;
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  `--user-data-dir=${profile}`, `--remote-debugging-port=${PORT}`, "--no-first-run", "--no-default-browser-check",
  `--window-size=${width},${height}`,
  "--auto-select-tab-capture-source-by-title=SF target", "--autoplay-policy=no-user-gesture-required",
  "http://localhost:3210/lab/",
], { stdio: "ignore" });

async function targets() {
  for (let i = 0; i < 60; i++) {
    try { return await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); } catch { await sleep(500); }
  }
  throw new Error("Chrome did not start");
}
async function connect(target) {
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  const calls = new Map(); let id = 0;
  ws.onmessage = ({ data }) => { const m = JSON.parse(data); calls.get(m.id)?.(m); calls.delete(m.id); };
  const send = (method, params = {}) => new Promise((r) => { calls.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  return {
    send,
    async run(expression) {
      const { result, error } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (error || result.exceptionDetails) throw new Error(JSON.stringify(error ?? result.exceptionDetails.exception?.description));
      return result.result.value;
    },
  };
}
const ready = async (tab) => { for (let i = 0; i < 60; i++) { if (await tab.run("!!window.lab").catch(() => false)) return; await sleep(500); } throw new Error("lab not ready"); };

try {
  const lab = await connect((await targets()).find((t) => t.type === "page"));
  await ready(lab);
  const made = await (await fetch(`http://127.0.0.1:${PORT}/json/new?http://localhost:3210/lab/`, { method: "PUT" })).json();
  const target = await connect(made);
  await ready(target);
  await target.run("document.title = 'SF target'");
  await target.run("window.lab.startSyncPattern()");
  await lab.send("Page.bringToFront");
  console.log("captured", JSON.stringify(await lab.run("window.lab.start({microphone:false,camera:false,computerSound:true})")));
  await target.send("Page.bringToFront");
  await sleep(500);
  console.log("recorder tab:", await lab.run("document.visibilityState"), "| recorded tab:", await target.run("document.visibilityState"));
  await sleep(Number(seconds) * 1000);
  await lab.run("window.lab.stop().then(m => { window.m = m; return m.status })");
  console.log("errors", await lab.run("JSON.stringify(window.lab.state.errors)"), "format", await lab.run("window.m.sources[0].mimeType"));
  console.log("export", await lab.run("window.lab.export(window.m).then(JSON.stringify)"));
  await lab.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: out });
  for (const f of ["lab.mp4", "screen.webm"]) rmSync(join(out, f), { force: true });
  await lab.run("window.lab.download()");
  const file = join(out, "lab.mp4");
  for (let i = 0; i < 60 && !existsSync(file); i++) await sleep(500);
  renameSync(file, join(out, `hidden-${seconds}s.mp4`));
  console.log("saved", join(out, `hidden-${seconds}s.mp4`));
} finally {
  chrome.kill("SIGKILL");
}
