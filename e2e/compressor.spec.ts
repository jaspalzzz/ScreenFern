import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const URL_PATH = "/video-compressor/";
const MB = 1e6;
let dir: string;
const at = (name: string) => join(dir, name);
const run = (...args: string[]) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { maxBuffer: 1e8 });
const BIG = ["-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-crf", "12", "-c:a", "aac", "-shortest"];
/** Moving detail that never repeats, like real footage: hard to make small. */
const footage = (size: string, fps: number, seconds: number) => [
  "-f", "lavfi", "-i", `testsrc2=s=${size}:r=${fps}:d=${seconds},noise=alls=12:allf=t`,
  "-f", "lavfi", "-i", `sine=frequency=440:duration=${seconds}`,
];

test.beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "compressor-"));
  run(...footage("1280x720", 30, 20), ...BIG, at("footage.mp4"));
  run(...footage("1280x720", 60, 8), ...BIG, at("smooth.mp4"));
  run(...footage("641x361", 30, 6), "-c:v", "libvpx", "-deadline", "realtime", "-b:v", "8M", "-c:a", "libopus", "-shortest", at("odd.webm"));
  run("-f", "lavfi", "-i", "color=c=white:s=1280x720:r=30:d=10,drawbox=x=mod(t*100\\,1000):y=300:w=80:h=80:t=fill", "-f", "lavfi", "-i", "anoisesrc=d=10", ...BIG, "-c:a", "pcm_s16le", "-ac", "2", "-ar", "48000", at("screen.mov"));
  run("-display_rotation", "90", "-i", at("footage.mp4"), "-t", "6", "-an", "-c", "copy", at("sideways.mov"));
  run("-f", "lavfi", "-i", "color=c=gray:s=64x64:r=5:d=600", "-f", "lavfi", "-i", "anullsrc=d=600", ...BIG, at("long.mp4"));
  run("-f", "lavfi", "-i", "testsrc=s=640x360:r=30:d=4,noise=alls=20:allf=t", ...BIG.slice(0, -1), at("tiny.mp4"));
  run("-f", "lavfi", "-i", "testsrc2=s=1280x720:r=30:d=4", "-c:v", "libvpx-vp9", "-b:v", "450k", at("small.webm"));
});
test.afterAll(() => rmSync(dir, { recursive: true, force: true }));

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

const choose = (page: Page, name: string) => page.getByLabel("Video", { exact: true }).setInputFiles(at(name));
const size = (page: Page) => page.getByLabel("Make it smaller than");
const downloadButton = (page: Page) => page.getByRole("button", { name: "Download smaller MP4" });

async function open(page: Page, name: string) {
  await page.goto(URL_PATH);
  await expect(page.getByRole("button", { name: "Choose a video" })).toBeVisible();
  await choose(page, name);
  await expect(page.getByLabel("Start at")).toBeEnabled();
}

async function download(page: Page) {
  const [file] = await Promise.all([page.waitForEvent("download", { timeout: 100_000 }), downloadButton(page).click()]);
  const path = await file.path();
  return { path, name: file.suggestedFilename(), bytes: statSync(path).size };
}

function look(file: string) {
  const { streams, format } = JSON.parse(
    execFileSync("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", file]).toString(),
  ) as { streams: { codec_type: string; codec_name: string; width: number; height: number; avg_frame_rate: string; side_data_list?: { rotation?: number }[] }[]; format: { duration: string } };
  const video = streams.find((s) => s.codec_type === "video")!;
  const [n, d] = video.avg_frame_rate.split("/").map(Number);
  return { ...video, sound: streams.find((s) => s.codec_type === "audio")?.codec_name, seconds: Number(format.duration), fps: n! / d! };
}

for (const target of [8, 4, 2]) {
  test(`real-looking footage lands within 5% under ${target} MB`, async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, "footage.mp4");
    await size(page).fill(String(target));
    const { path, name, bytes } = await download(page);
    const seen = look(path);
    console.log(`${target} MB asked, ${(bytes / MB).toFixed(2)} MB made, ${seen.width}x${seen.height}`);
    expect(name).toBe("footage-small.mp4");
    expect(bytes).toBeLessThanOrEqual(target * MB);
    expect(bytes).toBeGreaterThanOrEqual(0.95 * target * MB);
    expect(seen.codec_name).toBe("h264");
    expect(seen.sound).toBe("aac");
    expect(Math.abs(seen.seconds - 20)).toBeLessThan(0.15);
    // The whole thing plays.
    execFileSync("ffmpeg", ["-v", "error", "-xerror", "-i", path, "-f", "null", "-"]);
    await expect(page.getByText(/is now [\d.]+ MB/)).toBeVisible();
  });
}

test("gives up 60 pictures a second before the picture", async ({ page }) => {
  await open(page, "smooth.mp4");
  await size(page).fill("1");
  const { path, bytes } = await download(page);
  expect(bytes).toBeLessThanOrEqual(MB);
  expect(Math.round(look(path).fps)).toBe(30);
});

test("an easy video keeps all its pixels", async ({ page }) => {
  await open(page, "screen.mov");
  await size(page).fill("1");
  const { path, bytes } = await download(page);
  expect(bytes).toBeLessThanOrEqual(MB);
  expect([look(path).width, look(path).height]).toEqual([1280, 720]);
});

test("fits an odd-sized video", async ({ page }) => {
  await open(page, "odd.webm");
  await size(page).fill("0.6");
  expect((await download(page)).bytes).toBeLessThanOrEqual(0.6 * MB);
});

test("keeps a phone video the right way up", async ({ page }) => {
  await open(page, "sideways.mov");
  await size(page).fill("1");
  const seen = look((await download(page)).path);
  // Sideways, with a note saying to turn it, is how phones save them too.
  const turned = seen.side_data_list?.some(({ rotation }) => Math.abs(rotation ?? 0) === 90);
  expect(turned ? seen.height / seen.width : seen.width / seen.height).toBeCloseTo(9 / 16, 1);
  expect(seen.sound).toBeUndefined();
});

test("fits just the part kept", async ({ page }) => {
  await open(page, "footage.mp4");
  await page.getByLabel("Start at").fill("5");
  await page.getByLabel("Start at").press("Enter");
  await page.getByLabel("End at").fill("10");
  await page.getByLabel("End at").press("Enter");
  await size(page).fill("1");
  const { path, bytes } = await download(page);
  expect(bytes).toBeLessThanOrEqual(MB);
  expect(bytes).toBeGreaterThanOrEqual(0.95 * MB);
  expect(Math.abs(look(path).seconds - 5)).toBeLessThan(0.1);
});

test("says why a size won't do", async ({ page }) => {
  await open(page, "long.mp4");
  await size(page).fill("hello");
  await expect(page.getByText("Type the size you want, in MB.")).toBeVisible();
  await size(page).fill("500");
  await expect(page.getByText(/^Your video is already/)).toBeVisible();
  await expect(downloadButton(page)).toBeDisabled();
  await open(page, "footage.mp4");
  await size(page).fill("0.2");
  await expect(page.getByText(/^That's too small for a video this long\. Try 0\.\d MB/)).toBeVisible();
  await expect(size(page)).toHaveAttribute("aria-invalid", "true");
  await expect(size(page)).toHaveAccessibleDescription(/too small/);
  await page.getByRole("button", { name: "10 MB" }).click();
  await expect(downloadButton(page)).toBeEnabled();
});

test("Enter starts it", async ({ page }) => {
  await open(page, "footage.mp4");
  await size(page).fill("4");
  const file = page.waitForEvent("download");
  await size(page).press("Enter");
  await file;
});

test("a cancelled one can be started again", async ({ page }) => {
  await open(page, "footage.mp4");
  await size(page).fill("4");
  await downloadButton(page).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await size(page).fill("3");
  expect((await download(page)).bytes).toBeLessThanOrEqual(3 * MB);
});

for (const [width, height] of [[1366, 640], [853, 480], [1920, 1080], [768, 1024], [390, 844], [360, 640]] as const) {
  test(`fits ${width}x${height}`, async ({ page }) => {
    const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.setViewportSize({ width, height });
    await page.goto(URL_PATH);
    await expect(page.getByRole("button", { name: "Choose a video" })).toBeInViewport({ ratio: 1 });
    await fits();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/compress-${width}.png`, fullPage: true });
    await choose(page, "tiny.mp4");
    await expect(downloadButton(page)).toBeEnabled();
    if (width === 1366) await expect(downloadButton(page)).toBeInViewport({ ratio: 1 });
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/compress-open-${width}.png`, fullPage: true });
    await download(page);
    await fits();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/compress-done-${width}.png`, fullPage: true });
  });
}

test("a small video opens on a size it can reach, ready to go", async ({ page }) => {
  await open(page, "small.webm");
  await expect(page.getByText(/too small/)).toHaveCount(0);
  await expect(size(page)).toHaveAttribute("aria-invalid", "false");
  await expect(downloadButton(page)).toBeEnabled();
});
