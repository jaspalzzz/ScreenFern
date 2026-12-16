import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const URL_PATH = "/video-trimmer/";
const FPS = 30;
/** Each frame is one of this many greys in turn, so that any frame says which it is. */
const GREYS = 50;

let dir: string;
const at = (name: string) => join(dir, name);
const run = (...args: string[]) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { maxBuffer: 1e8 });

/** Ten seconds of numbered greys, with a tone. */
const SOURCE = (size = "320x240") => ["-f", "lavfi", "-i", `color=s=${size}:r=${FPS}:d=10,format=yuv420p,geq=lum='20+4*mod(N,${GREYS})':cb=128:cr=128`, "-f", "lavfi", "-i", "sine=frequency=440:duration=10"];
const H264 = ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-g", "60", "-c:a", "aac", "-shortest"];

test.beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "trimmer-"));
  run(...SOURCE(), ...H264, at("clip.mp4"));
  run(...SOURCE("321x241"), "-c:v", "libvpx", "-deadline", "realtime", "-c:a", "libopus", "-shortest", at("odd.webm"));
  run("-display_rotation", "90", "-i", at("clip.mp4"), "-c", "copy", at("sideways.mov"));
  run("-i", at("clip.mp4"), "-vn", "-c", "copy", at("sound.m4a"));
  run("-i", at("clip.mp4"), "-an", "-c", "copy", at("silent.mp4"));
  writeFileSync(at("broken.mp4"), "This is not a video.");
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
  await expect(page.getByLabel("Start at")).toBeEnabled();
}

async function type(page: Page, label: "Start at" | "End at", time: string) {
  await page.getByLabel(label).fill(time);
  await page.getByLabel(label).press("Enter");
}

const downloadButton = (page: Page) => page.getByRole("button", { name: "Download trimmed MP4" });

async function download(page: Page) {
  const [file] = await Promise.all([page.waitForEvent("download", { timeout: 45_000 }), downloadButton(page).click()]);
  return { path: await file.path(), name: file.suggestedFilename() };
}

interface Stream {
  codec_name: string;
  codec_type: string;
  duration: string;
  width: number;
  height: number;
  side_data_list?: { rotation?: number }[];
}

const streamsOf = (file: string) =>
  (JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", file]).toString()) as { streams: Stream[] }).streams;
const picture = (file: string) => streamsOf(file).find((s) => s.codec_type === "video")!;

/** Which of the greys each frame is. */
function frames(file: string): number[] {
  return [...run("-i", file, "-vf", "scale=1:1:flags=area,format=gray", "-fps_mode", "passthrough", "-f", "rawvideo", "-")].map((grey) => Math.round((grey - 20) / 4));
}

/** The place in the original of a trimmed frame, as greys away from where it should be. */
function greysOff(found: number, expected: number): number {
  const off = Math.abs(found - (expected % GREYS));
  return Math.min(off, GREYS - off);
}

const packetHashes = (file: string) =>
  execFileSync("ffprobe", ["-v", "error", "-select_streams", "v", "-show_packets", "-show_data_hash", "md5", "-show_entries", "packet=data_hash", "-of", "csv=p=0", file])
    .toString()
    .split("\n")
    .filter(Boolean);

for (const name of ["clip.mp4", "odd.webm"]) {
  test(`cuts both ends of ${name} to within a frame`, async ({ page }) => {
    await open(page, name);
    await type(page, "Start at", "2.5");
    await type(page, "End at", "0:07.2");
    await expect(page.getByText("The part you keep is 00:04.7 long.")).toBeVisible();
    const file = await download(page);
    expect(file.name).toBe(name.replace(/\..*/, "-trimmed.mp4"));
    expect(streamsOf(file.path).map((s) => s.codec_name).sort()).toEqual(["aac", "h264"]);
    for (const { duration } of streamsOf(file.path)) expect(Math.abs(Number(duration) - 4.7)).toBeLessThan(0.07);
    // What the browser's own player thinks a frame is and ours can differ by one.
    const reference = frames(at(name));
    const kept = frames(file.path);
    expect(Math.abs(kept.length - 4.7 * FPS)).toBeLessThanOrEqual(1);
    expect(greysOff(kept[0]!, reference[2.5 * FPS]!)).toBeLessThanOrEqual(1);
    expect(greysOff(kept.at(-1)!, reference[7.2 * FPS - 1]!)).toBeLessThanOrEqual(1);
    await expect(page.getByRole("link", { name: /Download again/ })).toBeVisible();
  });
}

test("cutting only the end leaves the picture exactly as it was", async ({ page }) => {
  await open(page, "clip.mp4");
  await type(page, "End at", "5");
  const file = await download(page);
  const kept = packetHashes(file.path);
  expect(Math.abs(kept.length - 5 * FPS)).toBeLessThanOrEqual(3);
  expect(kept).toEqual(packetHashes(at("clip.mp4")).slice(0, kept.length));
});

test("keeps a phone video the right way up", async ({ page }) => {
  await open(page, "sideways.mov");
  await type(page, "Start at", "4");
  const { path } = await download(page);
  const { width, height, side_data_list } = picture(path);
  const turned = side_data_list?.some(({ rotation }) => Math.abs(rotation ?? 0) === 90) ?? false;
  expect(turned ? width / height : height / width).toBeCloseTo(4 / 3, 1);
});

test("trims a video with no sound", async ({ page }) => {
  await open(page, "silent.mp4");
  await type(page, "Start at", "6");
  const { path } = await download(page);
  expect(streamsOf(path).map((s) => s.codec_name)).toEqual(["h264"]);
});

for (const name of ["sound.m4a", "broken.mp4"]) {
  test(`explains that ${name} can't be opened, and takes another`, async ({ page }) => {
    await page.goto(URL_PATH);
    await choose(page, name);
    await expect(page.getByRole("alert").filter({ hasText: `can't play ${name}` })).toBeVisible();
    await choose(page, "clip.mp4");
    await expect(page.getByLabel("Start at")).toBeEnabled();
    await expect(page.getByRole("alert").filter({ hasText: "can't play" })).toBeHidden();
  });
}

test("opens a video dropped on the page", async ({ page }) => {
  await page.goto(URL_PATH);
  await expect(page.getByRole("button", { name: "Choose a video" })).toBeVisible();
  // The button is in the page before the drop listener is attached, so drop again until the page is listening.
  await expect(async () => {
    await page.evaluate(async () => {
      const data = new DataTransfer();
      data.items.add(new File(["not a video"], "dropped.mp4", { type: "video/mp4" }));
      const over = new DragEvent("dragover", { dataTransfer: data, bubbles: true, cancelable: true });
      document.querySelector("h2")!.dispatchEvent(over);
      document.querySelector("h2")!.dispatchEvent(new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true }));
    });
    await expect(page.getByText("can't play dropped.mp4")).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10_000 });
});

test("only takes times that make sense", async ({ page }) => {
  await open(page, "clip.mp4");
  await expect(downloadButton(page)).toBeDisabled();
  await type(page, "Start at", "soon");
  await expect(page.getByLabel("Start at")).toHaveValue("00:00.0");
  await type(page, "End at", "99");
  await expect(page.getByLabel("End at")).toHaveValue("00:10.0");
  await expect(downloadButton(page)).toBeDisabled();
  await type(page, "End at", "4");
  await type(page, "Start at", "8");
  await expect(page.getByLabel("Start at")).toHaveValue("00:03.5");
  await page.getByRole("button", { name: "Reset trim" }).click();
  await expect(page.getByLabel("End at")).toHaveValue("00:10.0");
  await expect(downloadButton(page)).toBeDisabled();
});

test("changing the trim asks for a new MP4, and another video starts afresh", async ({ page }) => {
  await open(page, "clip.mp4");
  await type(page, "End at", "4");
  await download(page);
  await type(page, "End at", "3");
  await expect(downloadButton(page)).toBeVisible();
  const { path } = await download(page);
  expect(Number(picture(path).duration)).toBeCloseTo(3, 0);
  await choose(page, "silent.mp4");
  await expect(page.getByRole("heading", { name: "silent.mp4" })).toBeFocused();
  await expect(page.getByLabel("End at")).toHaveValue("00:10.0");
  await expect(downloadButton(page)).toBeDisabled();
});

test("can be cancelled and started again", async ({ page }) => {
  // Slow enough to press Cancel.
  await page.addInitScript(() => {
    const real = window.Worker;
    window.Worker = class extends real {
      override postMessage(...args: [unknown]) {
        setTimeout(() => super.postMessage(...args), 1500);
      }
    };
  });
  await open(page, "clip.mp4");
  await type(page, "Start at", "3");
  await downloadButton(page).click();
  await expect(page.getByLabel("Start at")).toBeDisabled();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByLabel("Start at")).toBeEnabled();
  await download(page);
});

test("clears away what it made on the next visit, but not another tab's", async ({ page, context }) => {
  const left = (p: Page) =>
    p.evaluate(async () => {
      const root = await navigator.storage.getDirectory();
      const names: string[] = [];
      for await (const name of (await root.getDirectoryHandle("scratch", { create: true })).keys()) names.push(name);
      return names.length;
    });
  await open(page, "clip.mp4");
  await type(page, "End at", "4");
  await download(page);
  const other = await context.newPage();
  await other.goto(URL_PATH);
  await other.waitForTimeout(1500);
  expect(await left(other)).toBe(1);
  await page.close();
  // It could still be downloading, so it is kept for ten minutes.
  await other.clock.install({ time: Date.now() + 11 * 60_000 });
  await other.reload();
  await expect.poll(() => left(other)).toBe(0);
});

test("sends nothing anywhere", async ({ page, baseURL }) => {
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET" || !/^(blob|data):/.test(r.url()) && !r.url().startsWith(new URL(baseURL!).origin)) sent.push(`${r.method()} ${r.url()}`);
  });
  await open(page, "clip.mp4");
  await type(page, "End at", "4");
  await download(page);
  expect(sent).toEqual([]);
});

for (const [width, height] of [[1366, 640], [853, 480], [1920, 1080], [768, 1024], [390, 844], [360, 640]] as const) {
  test(`fits ${width}x${height}`, async ({ page }) => {
    const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.setViewportSize({ width, height });
    await page.goto(URL_PATH);
    await expect(page.getByRole("button", { name: "Choose a video" })).toBeInViewport({ ratio: 1 });
    await fits();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/trim-${width}.png`, fullPage: true });
    await choose(page, "clip.mp4");
    await type(page, "Start at", "2");
    await fits();
    await page.waitForTimeout(500);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/trim-open-${width}.png`, fullPage: true });
  });
}
