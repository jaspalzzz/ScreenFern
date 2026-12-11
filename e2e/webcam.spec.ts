import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";

const URL_PATH = "/webcam-recorder/";
const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

async function turnOn(page: Page) {
  await page.goto(URL_PATH);
  await button(page, "Turn on camera").click();
  await expect(button(page, "Start recording")).toBeVisible();
}

async function record(page: Page, seconds: number) {
  await button(page, "Start recording").click();
  await expect(button(page, "Stop and save")).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(seconds * 1000);
}

const liveTracks = (page: Page) =>
  page.evaluate(() => (window as unknown as { opened: MediaStream[] }).opened.flatMap((s) => s.getTracks()).filter((t) => t.readyState === "live").length);

/** Remembers every camera and microphone opened, to check that none is left on. */
async function watchDevices(page: Page) {
  await page.addInitScript(() => {
    const opened: MediaStream[] = [];
    Object.assign(window, { opened });
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (c) => {
      const stream = await real(c);
      opened.push(stream);
      return stream;
    };
  });
}

test("shows the camera first, then records, saves and downloads an MP4", async ({ page }) => {
  await watchDevices(page);
  await page.goto(URL_PATH);
  await expect(page.getByText("Your camera is off")).toBeVisible();
  expect(await liveTracks(page)).toBe(0);
  await button(page, "Turn on camera").click();
  await expect.poll(() => page.getByLabel("Your camera").evaluate((v: HTMLVideoElement) => v.videoWidth)).toBeGreaterThan(0);
  await expect(button(page, "Start recording")).toBeFocused();
  await record(page, 4);
  await expect(page).toHaveTitle(/Recording 00:0/);
  await button(page, "Pause").click();
  await page.waitForTimeout(2000);
  await button(page, "Resume").click();
  await button(page, "Stop and save").click();
  await expect(page.getByText(/^Recording saved/)).toBeVisible();
  // On a phone, the button must not squeeze the words into a thin column.
  await page.setViewportSize({ width: 360, height: 640 });
  expect((await page.getByText(/^Recording saved/).boundingBox())!.width).toBeGreaterThan(180);
  await page.setViewportSize({ width: 1366, height: 640 });
  // The camera goes off as soon as the recording ends.
  expect(await liveTracks(page)).toBe(0);
  await expect(page.getByRole("heading", { name: "Your camera", exact: true })).toBeHidden();
  const link = page.getByRole("link", { name: /Download MP4/ });
  await expect(link).toBeVisible({ timeout: 30_000 });
  const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
  const found = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", await download.path()]).toString()) as {
    streams: { codec_name: string; duration: string; height?: number }[];
  };
  expect(found.streams.map((s) => s.codec_name).sort()).toEqual(["aac", "h264"]);
  expect(found.streams.find((s) => s.height)!.height).toBe(720);
  expect(Number(found.streams[0]!.duration)).toBeGreaterThan(3);
  expect(Number(found.streams[0]!.duration)).toBeLessThan(6.5);
});

test("the camera comes back for the next recording, and Record again goes straight on", async ({ page }) => {
  await turnOn(page);
  await record(page, 2);
  await button(page, "Stop and save").click();
  await button(page, "Record again").click();
  await expect(button(page, "Stop and save")).toBeVisible({ timeout: 15_000 });
  await button(page, "Stop and save").click();
  await expect(page.getByRole("heading", { name: "All recordings (2)" })).toBeVisible();
  await button(page, "New recording").click();
  await expect(button(page, "Start recording")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your recordings (2)" })).toBeVisible();
});

test("cancelling the countdown leaves the camera on, and Turn off camera turns it off", async ({ page }) => {
  await watchDevices(page);
  await turnOn(page);
  await button(page, "Start recording").click();
  await expect(button(page, "Cancel")).toBeFocused();
  await button(page, "Cancel").click();
  await expect(button(page, "Start recording")).toBeEnabled();
  await page.waitForTimeout(1000);
  expect(await liveTracks(page)).toBe(2);
  await button(page, "Turn off camera").click();
  await expect(button(page, "Turn on camera")).toBeVisible();
  expect(await liveTracks(page)).toBe(0);
});

test("records without a microphone, and says so", async ({ page }) => {
  await turnOn(page);
  await page.getByLabel("Microphone").selectOption("No microphone");
  await expect(button(page, "Start recording")).toBeEnabled();
  await record(page, 2);
  await expect(page.getByText("Recording without sound.")).toBeVisible();
  await button(page, "Stop and save").click();
  await expect(page.getByRole("link", { name: /Download MP4/ })).toBeVisible({ timeout: 30_000 });
});

test("a missing microphone is no reason to stop", async ({ page }) => {
  await page.addInitScript(() => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = (c) => (c?.audio ? Promise.reject(new DOMException("", "NotFoundError")) : real(c));
  });
  await turnOn(page);
  await expect(page.getByText("No microphone was found, so your video will have no sound.")).toBeVisible();
});

for (const [name, text] of [
  ["NotAllowedError", "blocking the camera"],
  ["NotFoundError", "No camera was found"],
  ["NotReadableError", "used by another app"],
] as const) {
  test(`explains ${name}, and lets the person try again`, async ({ page }) => {
    await page.addInitScript((n) => {
      navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("", n));
    }, name);
    await page.goto(URL_PATH);
    await button(page, "Turn on camera").click();
    await expect(page.getByText(text)).toBeVisible();
    await expect(button(page, "Turn on camera")).toBeEnabled();
  });
}

test("keeps what was saved when the camera is unplugged", async ({ page }) => {
  await watchDevices(page);
  await turnOn(page);
  await record(page, 3);
  await page.evaluate(() => {
    const track = (window as unknown as { opened: MediaStream[] }).opened[0]!.getVideoTracks()[0]!;
    track.stop();
    track.dispatchEvent(new Event("ended"));
  });
  await expect(page.getByText("Your camera stopped, so the recording ended.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "All recordings (1)" })).toBeVisible();
  await button(page, "New recording").click();
  await expect(button(page, "Start recording")).toBeVisible();
});

test("offers back a webcam recording cut off by a closed tab", async ({ page, context }) => {
  await turnOn(page);
  await record(page, 4);
  await page.close({ runBeforeUnload: false });
  const next = await context.newPage();
  await next.goto(URL_PATH);
  await next.getByRole("button", { name: /Open recording/ }).click();
  await expect(next.getByRole("link", { name: /Download MP4/ })).toBeVisible({ timeout: 30_000 });
});

for (const [width, height] of [[1366, 640], [853, 480], [1920, 1080], [768, 1024], [390, 844], [360, 640]] as const) {
  test(`fits ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(URL_PATH);
    await expect(button(page, "Turn on camera")).toBeInViewport({ ratio: 1 });
    await button(page, "Turn on camera").click();
    await expect(button(page, "Start recording")).toBeInViewport({ ratio: 1 });
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/webcam-${width}.png`, fullPage: true });
    await record(page, 1);
    await expect(button(page, "Stop and save")).toBeInViewport({ ratio: 1 });
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/webcam-live-${width}.png` });
    await button(page, "Stop and save").click();
    await expect(page.getByText(/^Recording saved/)).toBeVisible();
  });
}

test("the camera goes off while a saved recording is being watched", async ({ page }) => {
  await watchDevices(page);
  await turnOn(page);
  await record(page, 2);
  await button(page, "Stop and save").click();
  await button(page, "New recording").click();
  await expect(button(page, "Start recording")).toBeEnabled();
  await button(page, /Open recording/).click();
  await expect(page.getByRole("heading", { name: "Your recordings", exact: true })).toBeVisible();
  await expect.poll(() => liveTracks(page)).toBe(0);
  await page.goBack();
  await expect(button(page, "Start recording")).toBeEnabled();
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Your recordings", exact: true })).toBeVisible();
  await page.waitForTimeout(1000);
  expect(await liveTracks(page)).toBe(0);
});

test("changing the microphone keeps the keyboard where it was", async ({ page }) => {
  await turnOn(page);
  const picker = page.getByLabel("Microphone");
  await picker.focus();
  await picker.selectOption("No microphone");
  await expect(button(page, "Start recording")).toBeEnabled();
  await expect(picker).toBeFocused();
});

test("a slow failure does not hide a camera that is on", async ({ page }) => {
  await page.addInitScript(() => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    let calls = 0;
    navigator.mediaDevices.getUserMedia = (c) =>
      ++calls === 2 ? new Promise((_, reject) => setTimeout(() => reject(new DOMException("", "NotReadableError")), 1500)) : real(c);
  });
  await turnOn(page);
  const picker = page.getByLabel("Microphone");
  await picker.selectOption("No microphone");
  await picker.selectOption({ index: 0 });
  await expect(button(page, "Start recording")).toBeEnabled();
  await page.waitForTimeout(2500);
  await expect(button(page, "Start recording")).toBeEnabled();
  await expect(page.getByText("Your camera is off")).toBeHidden();
});

/** Makes the camera fail to open on the given goes, counting from 1. */
async function failOn(page: Page, goes: number[]) {
  await page.addInitScript((bad) => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    let calls = 0;
    navigator.mediaDevices.getUserMedia = (c) => (bad.includes(++calls) ? Promise.reject(new DOMException("", "NotReadableError")) : real(c));
  }, goes);
}

test("a failed switch keeps the camera and microphone that worked", async ({ page }) => {
  await failOn(page, [2]);
  await turnOn(page);
  const picker = page.getByLabel("Microphone");
  // The list of microphones arrives a moment after the camera.
  await expect(picker).not.toHaveValue("none");
  const before = await picker.inputValue();
  await picker.focus();
  await picker.selectOption("No microphone");
  await expect(page.getByText("used by another app")).toBeVisible();
  await expect(button(page, "Start recording")).toBeEnabled();
  await expect(picker).toHaveValue(before);
  await expect(picker).toBeFocused();
  // A later switch works, and clears the message.
  await picker.selectOption("No microphone");
  await expect(page.getByText("used by another app")).toBeHidden();
  await expect(button(page, "Start recording")).toBeEnabled();
  await expect(picker).toHaveValue("none");
});

test("when nothing will open, says so and offers to try again", async ({ page }) => {
  await failOn(page, [2, 3]);
  await turnOn(page);
  await page.getByLabel("Microphone").focus();
  await page.getByLabel("Microphone").selectOption("No microphone");
  await expect(page.getByText("used by another app")).toBeVisible();
  await expect(button(page, "Turn on camera")).toBeFocused();
  await button(page, "Turn on camera").click();
  await expect(button(page, "Start recording")).toBeEnabled();
});

test("says the camera stopped when it is unplugged before recording", async ({ page }) => {
  await watchDevices(page);
  await turnOn(page);
  await page.evaluate(() => {
    const track = (window as unknown as { opened: MediaStream[] }).opened[0]!.getVideoTracks()[0]!;
    track.stop();
    track.dispatchEvent(new Event("ended"));
  });
  await expect(page.getByText("Your camera stopped. Check that it's connected")).toBeVisible();
  await button(page, "Turn on camera").click();
  await expect(button(page, "Start recording")).toBeEnabled();
  await expect(page.getByText("Your camera stopped.")).toBeHidden();
});

test("sound lost while the computer is busy does not put the rest out of step", async ({ page, browser }) => {
  await turnOn(page);
  await record(page, 4);
  const cdp = await browser.newBrowserCDPSession();
  const { processInfo } = await cdp.send("SystemInfo.getProcessInfo");
  const audio = processInfo.find(({ type }) => type.includes("AudioService"))!.id;
  process.kill(audio, "SIGSTOP");
  await page.waitForTimeout(2000).finally(() => process.kill(audio, "SIGCONT"));
  await page.waitForTimeout(4000);
  await button(page, "Stop and save").click();
  const link = page.getByRole("link", { name: /Download MP4/ });
  await expect(link).toBeVisible({ timeout: 30_000 });
  const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
  const file = await download.path();
  const lastTime = (stream: string) =>
    Math.max(
      ...execFileSync("ffprobe", ["-v", "error", "-select_streams", stream, "-show_entries", "packet=pts_time", "-of", "csv=p=0", file])
        .toString()
        .split("\n")
        .map(Number.parseFloat)
        .filter(Number.isFinite),
    );
  expect(lastTime("v")).toBeGreaterThan(8);
  expect(Math.abs(lastTime("a") - lastTime("v"))).toBeLessThan(0.2);
});
