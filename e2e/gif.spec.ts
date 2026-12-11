import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const URL_PATH = "/video-to-gif/";
let dir: string;
const at = (name: string) => join(dir, name);
const run = (...args: string[]) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { maxBuffer: 1e9 });
const H264 = ["-c:v", "libx264", "-pix_fmt", "yuv420p"];

test.beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "gif-"));
  run("-f", "lavfi", "-i", "testsrc2=s=1280x720:r=30:d=12", ...H264, at("busy.mp4"));
  run("-f", "lavfi", "-i", "testsrc=s=640x360:r=30:d=4", ...H264, at("short.mp4"));
  run("-f", "lavfi", "-i", "color=c=#336699:s=1280x720:r=30:d=10", ...H264, at("still.mp4"));
  run("-f", "lavfi", "-i", "testsrc=s=200x120:r=30:d=2", ...H264, at("tiny.mp4"));
  run("-f", "lavfi", "-i", "color=c=gray:s=64x64:r=5:d=45", ...H264, at("long.mp4"));
  run("-display_rotation", "90", "-i", at("short.mp4"), "-c", "copy", at("sideways.mov"));
});
test.afterAll(() => rmSync(dir, { recursive: true, force: true }));

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

async function choose(page: Page, name: string) {
  await page.getByLabel("Video", { exact: true }).setInputFiles(at(name));
}

async function open(page: Page, name: string) {
  await page.goto(URL_PATH);
  await expect(page.getByRole("button", { name: "Choose a video" })).toBeVisible();
  await choose(page, name);
  await expect(downloadButton(page)).toBeEnabled();
}

async function type(page: Page, label: "Start at" | "End at", time: string) {
  await page.getByLabel(label).fill(time);
  await page.getByLabel(label).press("Enter");
}

const downloadButton = (page: Page) => page.getByRole("button", { name: "Download GIF" });

async function download(page: Page) {
  const [file] = await Promise.all([page.waitForEvent("download", { timeout: 50_000 }), downloadButton(page).click()]);
  return { path: await file.path(), name: file.suggestedFilename() };
}

function look(file: string) {
  const { streams, format } = JSON.parse(
    execFileSync("ffprobe", ["-v", "error", "-count_packets", "-show_streams", "-show_format", "-of", "json", file]).toString(),
  ) as { streams: { codec_name: string; width: number; height: number; nb_read_packets: string }[]; format: { duration: string } };
  return { ...streams[0]!, frames: Number(streams[0]!.nb_read_packets), seconds: Number(format.duration) };
}

/** How alike a GIF and the video it came from are, from 0 to 1. */
function likeness(gif: string, video: string, width: number, fps: number): number {
  const report = run("-i", gif, "-i", video, "-lavfi", `[0]fps=${fps}[a];[1]fps=${fps}:round=down,scale=${width}:-1[b];[a][b]ssim=stats_file=-`, "-f", "null", "-").toString();
  const scores = [...report.matchAll(/All:([\d.]+)/g)].map(([, score]) => Number(score));
  return scores.reduce((sum, score) => sum + score, 0) / scores.length;
}

test("makes a GIF that looks like the video, and downloads it", async ({ page }) => {
  await open(page, "short.mp4");
  const file = await download(page);
  expect(file.name).toBe("short.gif");
  const { codec_name, width, height, seconds } = look(file.path);
  expect(codec_name).toBe("gif");
  expect([width, height]).toEqual([480, 270]);
  expect(Math.abs(seconds - 4)).toBeLessThan(0.11);
  expect(likeness(file.path, at("short.mp4"), 480, 10)).toBeGreaterThan(0.85);
  await expect.poll(() => page.getByAltText("Your GIF").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(480);
});

test("ten busy seconds come out under 10 MB", async ({ page }) => {
  await open(page, "busy.mp4");
  await expect(page.getByLabel("End at")).toHaveValue("00:10.0");
  const { path } = await download(page);
  const { seconds, frames } = look(path);
  expect(Math.abs(seconds - 10)).toBeLessThan(0.11);
  expect(frames).toBe(100);
  console.log(`busy 10 s: ${(statSync(path).size / 1e6).toFixed(1)} MB`);
  expect(statSync(path).size).toBeLessThan(10e6);
});

test("a still picture takes almost no room", async ({ page }) => {
  await open(page, "still.mp4");
  const { path } = await download(page);
  expect(statSync(path).size).toBeLessThan(60_000);
  expect(Math.abs(look(path).seconds - 10)).toBeLessThan(0.11);
});

test("takes the part, size and movement asked for", async ({ page }) => {
  await open(page, "short.mp4");
  await type(page, "Start at", "1");
  await type(page, "End at", "3");
  await page.getByLabel("Small").check();
  await page.getByLabel("Smooth").check();
  const { path } = await download(page);
  const { width, seconds, frames } = look(path);
  expect(width).toBe(320);
  expect(Math.abs(seconds - 2)).toBeLessThan(0.06);
  // Nothing new in some of them, so those are not saved.
  expect(frames).toBeGreaterThan(5);
  expect(frames).toBeLessThanOrEqual(40);
  run("-ss", "1", "-t", "2", "-i", at("short.mp4"), ...H264, at("part.mp4"));
  expect(likeness(path, at("part.mp4"), 320, 20)).toBeGreaterThan(0.85);
});

test("never enlarges a small video", async ({ page }) => {
  await open(page, "tiny.mp4");
  await page.getByLabel("Large").check();
  const { width, height } = look((await download(page)).path);
  expect([width, height]).toEqual([200, 120]);
});

test("keeps a phone video the right way up", async ({ page }) => {
  await open(page, "sideways.mov");
  const { width, height } = look((await download(page)).path);
  expect([width, height]).toEqual([270, 480]);
});

test("won't make one over 30 seconds", async ({ page }) => {
  await open(page, "long.mp4");
  await type(page, "End at", "40");
  await expect(downloadButton(page)).toBeDisabled();
  await expect(page.getByText("A GIF can be up to 30 seconds.")).toBeVisible();
  await type(page, "Start at", "10");
  await expect(downloadButton(page)).toBeEnabled();
});

test("the keyboard stays in the download box", async ({ page }) => {
  await open(page, "busy.mp4");
  await page.getByLabel("Large").check();
  await page.getByLabel("Smooth").check();
  await downloadButton(page).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(downloadButton(page)).toBeFocused();
});

test("changing a setting asks for a new GIF", async ({ page }) => {
  await open(page, "tiny.mp4");
  await download(page);
  await page.getByLabel("Smooth").check();
  await expect(page.getByAltText("Your GIF")).toBeHidden();
  await download(page);
});

for (const [width, height] of [[1366, 640], [853, 480], [1920, 1080], [768, 1024], [390, 844], [360, 640]] as const) {
  test(`fits ${width}x${height}`, async ({ page }) => {
    const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.setViewportSize({ width, height });
    await page.goto(URL_PATH);
    await expect(page.getByRole("button", { name: "Choose a video" })).toBeInViewport({ ratio: 1 });
    await fits();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/gif-${width}.png`, fullPage: true });
    await choose(page, "tiny.mp4");
    await download(page);
    await fits();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/gif-open-${width}.png`, fullPage: true });
  });
}
