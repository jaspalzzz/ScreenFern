import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const URL_PATH = "/webm-to-mp4/";
let dir: string;
const at = (name: string) => join(dir, name);
const run = (...args: string[]) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { maxBuffer: 1e8 });

const SOURCE = ["-f", "lavfi", "-i", "testsrc=s=320x240:r=30:d=4", "-f", "lavfi", "-i", "sine=duration=4"];
const VP9 = ["-c:v", "libvpx-vp9", "-deadline", "realtime", "-cpu-used", "8", "-pix_fmt", "yuv420p"];
const OPUS = ["-c:a", "libopus", "-shortest"];

test.beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "webm-"));
  run(...SOURCE, "-c:v", "libvpx", "-deadline", "realtime", ...OPUS, at("vp8.webm"));
  run(...SOURCE, ...VP9, ...OPUS, at("vp9.webm"));
  run(...SOURCE, ...VP9, "-ac", "2", "-c:a", "vorbis", "-strict", "-2", "-shortest", at("vorbis.webm"));
  run(...SOURCE, "-c:v", "libvpx", "-pix_fmt", "yuva420p", "-auto-alt-ref", "0", "-deadline", "realtime", ...OPUS, at("clear.webm"));
  run(...SOURCE, ...VP9, "-an", at("silent.webm"));
  // As browsers save it: no length written anywhere.
  run(...SOURCE, ...VP9, ...OPUS, "-live", "1", at("endless.webm"));
  // As Chrome's own recorder saves it: H.264 inside. Only Matroska will take that from ffmpeg.
  run(...SOURCE, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-bf", "0", ...OPUS, "-f", "matroska", at("h264.webm"));
  run(...SOURCE, "-vn", "-c:a", "libopus", at("sound.webm"));
  run(...SOURCE, "-c:v", "libx264", "-pix_fmt", "yuv420p", at("already.mp4"));
  writeFileSync(at("broken.webm"), "This is not a video.");
});
test.afterAll(() => rmSync(dir, { recursive: true, force: true }));

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

async function choose(page: Page, ...names: string[]) {
  await page.getByLabel("WebM videos").first().setInputFiles(names.map(at));
}

interface Stream {
  codec_name: string;
  codec_type: string;
  pix_fmt?: string;
  duration: string;
}
const streamsOf = (file: string) =>
  (JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", file]).toString()) as { streams: Stream[] }).streams;
const row = (page: Page, name: string) => page.getByRole("listitem").filter({ hasText: name });

for (const name of ["vp8.webm", "vp9.webm", "vorbis.webm", "clear.webm", "endless.webm", "h264.webm", "silent.webm"]) {
  test(`converts ${name} and downloads it`, async ({ page }) => {
    await page.goto(URL_PATH);
    const download = page.waitForEvent("download", { timeout: 45_000 });
    await choose(page, name);
    const file = await download;
    expect(file.suggestedFilename()).toBe(name.replace("webm", "mp4"));
    const streams = streamsOf(await file.path());
    expect(streams.map((s) => s.codec_name).sort()).toEqual(name === "silent.webm" ? ["h264"] : ["aac", "h264"]);
    for (const { duration } of streams) expect(Math.abs(Number(duration) - 4)).toBeLessThan(0.1);
    expect(streams.find((s) => s.codec_type === "video")!.pix_fmt).toBe("yuv420p");
    await expect(page.getByRole("link", { name: /Download again/ })).toBeVisible();
  });
}

test("keeps the picture close to the original", async ({ page }) => {
  await page.goto(URL_PATH);
  const download = page.waitForEvent("download", { timeout: 45_000 });
  await choose(page, "vp9.webm");
  const path = await (await download).path();
  const report = execFileSync("ffmpeg", ["-v", "error", "-i", path, "-i", at("vp9.webm"), "-lavfi", "ssim=stats_file=-", "-f", "null", "-"]).toString();
  const scores = [...report.matchAll(/All:([\d.]+)/g)].map(([, score]) => Number(score));
  expect(scores.length).toBeGreaterThan(110);
  expect(scores.reduce((sum, score) => sum + score, 0) / scores.length).toBeGreaterThan(0.95);
});

test("converts several in turn, and one bad file doesn't stop the rest", async ({ page }) => {
  await page.goto(URL_PATH);
  let downloads = 0;
  page.on("download", () => downloads++);
  await choose(page, "vp8.webm", "broken.webm", "sound.webm", "vp9.webm");
  await expect(page.getByRole("heading", { name: "Your 4 videos" })).toBeFocused();
  await expect(row(page, "vp9.webm").getByText("Waiting its turn")).toBeVisible();
  await expect(row(page, "vp9.webm").getByRole("link", { name: /Download MP4/ })).toBeVisible({ timeout: 45_000 });
  await expect(row(page, "vp8.webm").getByRole("link", { name: /Download MP4/ })).toBeVisible();
  for (const bad of ["broken.webm", "sound.webm"]) await expect(row(page, bad).getByRole("alert")).toContainText("couldn't convert this video");
  expect(downloads).toBe(0);
  const [file] = await Promise.all([page.waitForEvent("download"), row(page, "vp8.webm").getByRole("link").click()]);
  expect(streamsOf(await file.path()).length).toBe(2);
});

test("removing one lets the next take its turn", async ({ page }) => {
  await page.goto(URL_PATH);
  await choose(page, "vp8.webm", "vp9.webm");
  await page.getByRole("button", { name: "Remove vp8.webm" }).click();
  await expect(page.getByRole("heading", { name: "Your video", exact: true })).toBeFocused();
  await expect(page.getByRole("link", { name: /Download MP4/ })).toBeVisible({ timeout: 45_000 });
  await page.getByRole("button", { name: "Remove vp9.webm" }).click();
  await expect(page.getByRole("button", { name: "Choose WebM videos" })).toBeVisible();
});

test("adding more keeps what is done", async ({ page }) => {
  await page.goto(URL_PATH);
  await choose(page, "vp8.webm");
  await expect(page.getByRole("link", { name: /Download again/ })).toBeVisible({ timeout: 45_000 });
  const before = await page.getByRole("link", { name: /Download again/ }).getAttribute("href");
  await choose(page, "silent.webm");
  await expect(row(page, "silent.webm").getByRole("link", { name: /Download/ })).toBeVisible({ timeout: 45_000 });
  expect(await row(page, "vp8.webm").getByRole("link").getAttribute("href")).toBe(before);
});

test("leaves out files that aren't WebM, and says so", async ({ page }) => {
  await page.goto(URL_PATH);
  await choose(page, "already.mp4");
  await expect(page.getByText("already.mp4 isn't a WebM video. This page only converts WebM.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Choose WebM videos" })).toBeVisible();
});

for (const [width, height] of [[1366, 640], [853, 480], [1920, 1080], [768, 1024], [390, 844], [360, 640]] as const) {
  test(`fits ${width}x${height}`, async ({ page }) => {
    const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.setViewportSize({ width, height });
    await page.goto(URL_PATH);
    await expect(page.getByRole("button", { name: "Choose WebM videos" })).toBeInViewport({ ratio: 1 });
    await fits();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/webm-${width}.png`, fullPage: true });
    await choose(page, "vp8.webm", "broken.webm");
    await expect(row(page, "vp8.webm").getByRole("link")).toBeVisible({ timeout: 45_000 });
    await fits();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/webm-open-${width}.png`, fullPage: true });
  });
}
