// Turns what record.mjs filmed into the demo video. Usage: node scripts/demo/compose.mjs <dir>
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const dir = resolve(process.argv[2]);
const WIDTH = 1920;
const HEIGHT = 1080;
const VIDEO = { x: 192, y: 40, width: 1536, height: 864 };
const font = readFileSync("src/app/fonts/archivo-latin-wdth-normal.woff2").toString("base64");
const logo = readFileSync("src/app/icon.svg", "utf8");

const PARTS = [
  { shot: "1-open", caption: "Open ScreenFern" },
  { shot: "2-start", caption: "Press Start" },
  {
    card: "ask",
    seconds: 3.2,
    html: `<h1>Your browser asks<br>what to share</h1><div class="choices">${[
      ["A tab", '<rect x="4" y="10" width="92" height="50"/><path d="M4 22h92M4 10h34v12" />'],
      ["A window", '<rect x="4" y="10" width="92" height="50"/><path d="M4 22h92"/>'],
      ["The whole screen", '<rect x="4" y="6" width="92" height="50"/><path d="M34 66h32M50 56v10"/>'],
    ]
      .map(([name, path]) => `<div><svg viewBox="0 0 100 70">${path}</svg><p>${name}</p></div>`)
      .join("")}</div>`,
  },
  { shot: "3-countdown", caption: "Get ready" },
  { shot: "4-show", caption: "Show what you mean" },
  { shot: "5-stop", caption: "It saves as you go" },
  { shot: "6-saved", caption: "Watch it back" },
  { shot: "7-download", caption: "Download your video" },
  { card: "end", seconds: 3.2, html: `<div class="logo">${logo}</div><h1>ScreenFern</h1><p class="end">Free. No sign-up. No watermark.</p>` },
];

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
const draw = async (file, body) => {
  await page.setContent(`<style>
    @font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:100 900;font-stretch:62% 125%}
    *{margin:0;box-sizing:border-box}
    body{width:${WIDTH}px;height:${HEIGHT}px;background:#1f7a4d;color:#fff;font-family:A;display:flex;flex-direction:column;align-items:center;justify-content:center}
    h1,.caption{font-weight:800;font-stretch:68%;text-transform:uppercase;line-height:1.05;text-align:center}
    h1{font-size:140px}.caption{position:absolute;left:0;right:0;bottom:44px;font-size:88px}
    .choices{display:flex;gap:120px;margin-top:80px}.choices div{text-align:center}.choices svg{width:230px;fill:none;stroke:#fff;stroke-width:3.500}
    .choices p{margin-top:16px;font-size:48px;font-weight:700}.logo svg{width:200px;height:200px}.logo{margin-bottom:36px;background:#fff;padding:56px;border-radius:50%;line-height:0}
    .end{font-size:64px;font-weight:700;margin-top:36px}
  </style>${body}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file });
};

/** Without this, the colours come out slightly wrong. */
const COLOUR = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p";

const run = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
const encode = ["-an", "-r", "30", "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
const clips = [];
for (const [i, part] of PARTS.entries()) {
  const still = `${dir}/part${i}.png`;
  const clip = `${dir}/part${i}.mp4`;
  if (part.card) {
    await draw(still, part.html);
    run("-loop", "1", "-t", String(part.seconds), "-i", still, "-vf", COLOUR, ...encode, clip);
  } else {
    await draw(still, `<style>body{background:#0e0e0e}</style><p class="caption">${part.caption}</p>`);
    run(
      "-f", "concat", "-safe", "0", "-i", `${dir}/${part.shot}/list.txt`, "-loop", "1", "-i", still,
      "-filter_complex", `[0]fps=30,scale=${VIDEO.width}:${VIDEO.height}:flags=lanczos,format=rgb24[v];[1][v]overlay=${VIDEO.x}:${VIDEO.y}:shortest=1:format=rgb,${COLOUR}`,
      ...encode, clip,
    );
  }
  clips.push(clip);
}
await browser.close();
run(...clips.flatMap((clip) => ["-i", clip]), "-filter_complex", `${clips.map((_, i) => `[${i}:v]`).join("")}concat=n=${clips.length}:v=1[v]`, "-map", "[v]", ...encode, "-movflags", "+faststart", `${dir}/demo.mp4`);
console.log(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration,size", "-of", "csv=p=0", `${dir}/demo.mp4`]).toString());
