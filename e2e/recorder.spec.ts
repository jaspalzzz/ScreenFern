import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";

interface Probe {
  streams: { codec_name: string; codec_type: string; width?: number; height?: number; profile?: string }[];
  format: { duration: string };
}

function probe(file: string): Probe {
  return JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file]).toString()) as Probe;
}

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

const startButton = (page: Page) => page.getByRole("button", { name: "Start recording" });

async function record(page: Page, seconds: number) {
  await startButton(page).click();
  await expect(page.getByRole("button", { name: "Stop and save" })).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(seconds * 1000);
}

async function downloadMp4(page: Page): Promise<Probe> {
  const link = page.getByRole("link", { name: /Download MP4/ });
  await expect(link).toBeVisible({ timeout: 30_000 });
  const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
  expect(download.suggestedFilename()).toMatch(/^ScreenFern \d{4}-\d\d-\d\d \d\d\.\d\d\.mp4$/);
  return probe(await download.path());
}

test("records, pauses, saves and downloads an MP4 with sound", async ({ page }) => {
  await page.goto("/");
  await record(page, 4);
  await page.getByRole("button", { name: "Pause" }).click();
  await page.waitForTimeout(500);
  const paused = await page.getByRole("timer").textContent();
  await page.waitForTimeout(3000);
  expect(await page.getByRole("timer").textContent()).toBe(paused);
  await page.getByRole("button", { name: "Resume" }).click();
  await page.waitForTimeout(2000);
  await page.getByRole("button", { name: "Stop and save" }).click();
  const { streams, format } = await downloadMp4(page);
  expect(streams.map((s) => s.codec_name).sort()).toEqual(["aac", "h264"]);
  // About 6 seconds recorded; the 3-second pause must not be in the file.
  expect(Number(format.duration)).toBeGreaterThan(4.5);
  expect(Number(format.duration)).toBeLessThan(8);
  const video = streams.find((s) => s.codec_type === "video")!;
  expect(video.width).toBeLessThanOrEqual(1920);
  expect(video.height).toBeLessThanOrEqual(1080);
});

const cameraBox = (page: Page) => page.getByRole("group", { name: /^Your camera\. Drag/ });

async function shownFrame(page: Page): Promise<{ screen: number; camera: number }> {
  return page.evaluate(() => ({
    screen: document.querySelector<HTMLVideoElement>('video[aria-label="Your recording"]')!.currentTime,
    camera: document.querySelector<HTMLVideoElement>('video[aria-label="Your camera"]')!.currentTime,
  }));
}

test("after stopping, says it worked and lists the recording", async ({ page }) => {
  await page.goto("/");
  await record(page, 3);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(page.getByText(/^Recording saved · 00:0\d/)).toBeInViewport();
  await expect(page).toHaveTitle(/Recording saved/);
  await expect(page.getByRole("heading", { name: "All recordings (1)" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: /New.*Open recording/ })).toBeVisible();
  // Reload stays with the recordings; Back returns to the start.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Your recordings" })).toBeVisible();
  await page.getByRole("button", { name: "New recording" }).click();
  await expect(startButton(page)).toBeVisible();
  expect(new URL(page.url()).hash).toBe("");
  await expect(page.getByRole("heading", { name: "Your recordings (1)" })).toBeVisible();
});

test("Back leaves the recordings, and a second recording joins the list", async ({ page }) => {
  await page.goto("/");
  await record(page, 2);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(page.getByText(/^Recording saved/)).toBeVisible();
  await page.goBack();
  await expect(startButton(page)).toBeVisible();
  await page.goForward();
  await expect(page.getByRole("heading", { name: "All recordings (1)" })).toBeVisible();
  await page.goBack();
  await expect(startButton(page)).toBeVisible();
  await record(page, 2);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(page.getByRole("heading", { name: "All recordings (2)" })).toBeVisible();
  await page.getByRole("button", { name: /Open recording/ }).nth(1).click();
  await expect(page.getByText(/^Recording saved/)).toBeHidden();
  await page.getByRole("button", { name: /^Delete recording/ }).nth(1).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page.getByRole("heading", { name: "All recordings (1)" })).toBeFocused();
  await page.getByRole("button", { name: /^Delete recording/ }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(startButton(page)).toBeVisible();
});

test("plays the camera with the recording, in step, and the MP4 matches", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Camera", { exact: true }).check();
  await record(page, 6);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(cameraBox(page)).toBeVisible();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.waitForTimeout(2500);
  const playing = await shownFrame(page);
  expect(playing.screen).toBeGreaterThan(1);
  expect(Math.abs(playing.screen - playing.camera)).toBeLessThan(0.5);
  await page.getByRole("slider", { name: "Place in the recording" }).fill("4");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.waitForTimeout(500);
  const jumped = await shownFrame(page);
  expect(Math.abs(jumped.screen - jumped.camera)).toBeLessThan(0.5);

  // Every shape keeps the camera inside the picture.
  for (const shape of ["Circle", "Rounded", "Square", "Wide", "Tall"]) {
    await page.getByLabel(shape, { exact: true }).check({ force: true });
    await expect(cameraBox(page)).toBeInViewport();
  }
  // Dragging and the arrow keys move it.
  const before = (await cameraBox(page).boundingBox())!;
  await page.mouse.move(before.x + 20, before.y + 20);
  await page.mouse.down();
  await page.mouse.move(before.x - 180, before.y - 80, { steps: 5 });
  await page.mouse.up();
  const dragged = (await cameraBox(page).boundingBox())!;
  expect(Math.abs(dragged.x - (before.x - 200))).toBeLessThan(6);
  expect(Math.abs(dragged.y - (before.y - 100))).toBeLessThan(6);
  await cameraBox(page).press("ArrowLeft");
  expect((await cameraBox(page).boundingBox())!.x).toBeLessThan(dragged.x);

  await page.getByLabel("White border").check({ force: true });
  await page.getByLabel("Top left").check({ force: true });
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 40_000 }), page.getByRole("button", { name: "Download MP4" }).click()]);
  const file = await download.path();
  expect(probe(file).streams).toHaveLength(2);
  await expect(page.getByText("Your download should have started")).toBeVisible();
  // A white border drawn at the top left of the MP4, where the preview shows it.
  const box = await page.evaluate(() => {
    const g = document.querySelector('[role="group"]')!.getBoundingClientRect();
    const f = document.querySelector('[role="group"]')!.parentElement!.getBoundingClientRect();
    return { x: (g.x - f.x) / f.width, y: (g.y - f.y) / f.height, h: g.height / f.height };
  });
  const { width, height } = probe(file).streams.find((v) => v.codec_type === "video")!;
  const x = Math.round(box.x * width!) + 2;
  const y = Math.round((box.y + box.h / 2) * height!);
  const pixel = execFileSync("ffmpeg", ["-v", "error", "-ss", "2", "-i", file, "-frames:v", "1", "-vf", `crop=2:2:${x}:${y},scale=1:1`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
  expect(Math.min(...pixel)).toBeGreaterThan(200);

  // A second look makes a second, working MP4.
  await page.getByLabel("Wide", { exact: true }).check({ force: true });
  const [second] = await Promise.all([page.waitForEvent("download", { timeout: 40_000 }), page.getByRole("button", { name: "Download MP4" }).click()]);
  expect(probe(await second.path()).streams).toHaveLength(2);
  // While one is being made the camera is locked, and cancelling unlocks it without downloading anything.
  await page.getByLabel("Tall", { exact: true }).check({ force: true });
  await page.getByRole("button", { name: "Download MP4" }).click();
  await expect(page.getByLabel("Circle", { exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByLabel("Circle", { exact: true })).toBeEnabled();

  // The choice is remembered.
  await page.waitForTimeout(500);
  await page.reload();
  await expect(page.getByLabel("White border")).toBeChecked();
  // Hiding the camera leaves it out of the MP4 and makes it quick.
  await page.getByLabel("Show camera").uncheck();
  await expect(cameraBox(page)).toBeHidden();
  await expect(page.getByRole("link", { name: /Download MP4/ })).toBeVisible({ timeout: 20_000 });
});

test("offers back a recording cut off by a closed tab", async ({ page, context }) => {
  await page.goto("/");
  await record(page, 5);
  await page.close({ runBeforeUnload: false });
  const next = await context.newPage();
  await next.goto("/");
  await expect(next.getByText("recovered after being cut off")).toBeVisible();
  await next.getByRole("button", { name: /Open recording/ }).click();
  expect(Number((await downloadMp4(next)).format.duration)).toBeGreaterThan(3);
  // Pressing Download is no proof the file arrived, so the copy here must survive it.
  await next.reload();
  await expect(next.getByRole("heading", { name: "All recordings (1)" })).toBeVisible();
});

test("does not offer a recording that another tab is still making", async ({ page, context }) => {
  await page.goto("/");
  await record(page, 2);
  const other = await context.newPage();
  await other.goto("/");
  await other.waitForTimeout(1500);
  await expect(other.getByRole("heading", { name: /^Your recordings/ })).toBeHidden();
});

test("a finished recording that was never downloaded can be deleted", async ({ page }) => {
  await page.goto("/");
  await record(page, 2);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(page.getByRole("link", { name: /Download MP4/ })).toBeVisible({ timeout: 30_000 });
  await page.reload();
  await page.getByRole("button", { name: /^Delete recording/ }).click();
  await page.getByRole("button", { name: "Keep it" }).click();
  await expect(page.getByRole("button", { name: /^Delete recording/ })).toBeFocused();
  await page.getByRole("button", { name: /^Delete recording/ }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(startButton(page)).toBeVisible();
});

test("saves and explains when sharing is ended from the browser", async ({ page }) => {
  await page.addInitScript(() => {
    const real = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getDisplayMedia = async (o) => {
      const s = await real(o);
      (window as unknown as { endShare: () => void }).endShare = () => {
        const t = s.getVideoTracks()[0]!;
        t.stop();
        t.dispatchEvent(new Event("ended"));
      };
      return s;
    };
  });
  await page.goto("/");
  await record(page, 3);
  await page.evaluate(() => (window as unknown as { endShare: () => void }).endShare());
  await expect(page.getByText("You stopped sharing, so the recording ended.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Download MP4/ })).toBeVisible({ timeout: 30_000 });
});

test("says so when the microphone stops mid-recording", async ({ page }) => {
  await page.addInitScript(() => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (o) => {
      const s = await real(o);
      (window as unknown as { endMic: () => void }).endMic = () => {
        const t = s.getAudioTracks()[0]!;
        t.stop();
        t.dispatchEvent(new Event("ended"));
      };
      return s;
    };
  });
  await page.goto("/");
  await record(page, 2);
  await page.evaluate(() => (window as unknown as { endMic: () => void }).endMic());
  await expect(page.getByText("Your microphone stopped during this recording. The screen is still recording.")).toBeVisible();
  await expect(page.getByRole("definition").first()).toHaveText("Stopped");
  await expect(page).toHaveTitle(/^⚠ Recording/);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(page.getByRole("heading", { name: "Your recordings" })).toBeVisible();
  await expect(page.getByText("Your microphone stopped during this recording.")).toBeVisible();
});

for (const camera of [false, true]) {
  test(`survives the shared window being resized${camera ? ", with the camera" : ""}`, async ({ page }) => {
    await page.addInitScript(() => {
      navigator.mediaDevices.getDisplayMedia = async () => {
        const canvas = Object.assign(document.createElement("canvas"), { width: 1280, height: 720 });
        const c = canvas.getContext("2d")!;
        let n = 0;
        setInterval(() => {
          if (++n === 180) Object.assign(canvas, { width: 700, height: 900 });
          c.fillStyle = `hsl(${n * 3} 80% 50%)`;
          c.fillRect(0, 0, canvas.width, canvas.height);
        }, 33);
        return canvas.captureStream(30);
      };
    });
    await page.goto("/");
    await page.getByLabel("Computer sound").uncheck();
    if (camera) await page.getByLabel("Camera", { exact: true }).check();
    await record(page, 8);
    await page.getByRole("button", { name: "Stop and save" }).click();
    const ask = camera ? page.getByRole("button", { name: "Download MP4" }) : page.getByRole("link", { name: /Download MP4/ });
    await expect(ask).toBeVisible({ timeout: 30_000 });
    const [download] = await Promise.all([page.waitForEvent("download", { timeout: 30_000 }), ask.click()]);
    const file = await download.path();
    // Every frame must decode cleanly, before and after the resize.
    expect(execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "null", "-"], { stdio: ["ignore", "pipe", "pipe"] }).toString()).toBe("");
    expect(Number(probe(file).format.duration)).toBeGreaterThan(6);
  });
}

test("an unreadable recording can still be deleted", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    const root = await navigator.storage.getDirectory();
    const dir = await (await root.getDirectoryHandle("recordings", { create: true })).getDirectoryHandle("broken", { create: true });
    const file = await (await dir.getFileHandle("screen.webm", { create: true })).createWritable();
    await file.write("not a video");
    await file.close();
  });
  await page.reload();
  await expect(page.getByText("A recording that can't be read").first()).toBeVisible();
  await page.getByRole("button", { name: /^Delete recording/ }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page.getByText("A recording that can't be read")).toBeHidden();
});

test("keeps focus on the controls through the countdown", async ({ page }) => {
  await page.goto("/");
  await startButton(page).click();
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
});

test("keeps what was saved when the browser runs out of space", async ({ page, context }) => {
  await page.goto("/");
  const cdp = await context.newCDPSession(page);
  await record(page, 3);
  await cdp.send("Storage.overrideQuotaForOrigin", { origin: new URL(page.url()).origin, quotaSize: 1000 });
  await expect(page.getByText("ran out of space")).toBeVisible({ timeout: 15_000 });
  await cdp.send("Storage.overrideQuotaForOrigin", { origin: new URL(page.url()).origin });
});

test("asks before recording without the computer's sound", async ({ page }) => {
  await page.addInitScript(() => {
    const real = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getDisplayMedia = (o) => real({ ...o, audio: false });
  });
  await page.goto("/");
  await page.getByLabel("Computer sound").check();
  await startButton(page).click();
  await expect(page.getByText("sound isn't being shared")).toBeVisible();
  // The way to fix it is spelled out step by step: pick a tab, and turn on its sound switch.
  const steps = page.getByRole("alert").getByRole("listitem");
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(1)).toContainText("tab");
  await expect(steps.nth(2)).toContainText("sound switch");
  await page.getByRole("button", { name: "Record without it" }).click();
  await expect(page.getByRole("button", { name: "Stop and save" })).toBeVisible({ timeout: 10_000 });
});

test("the countdown can be cancelled", async ({ page }) => {
  await page.goto("/");
  await startButton(page).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(startButton(page)).toBeEnabled();
  await expect(startButton(page)).toBeFocused();
  await page.waitForTimeout(4000);
  await expect(startButton(page)).toBeVisible();
});

for (const [what, method, name, text] of [
  ["nothing is shared", "getDisplayMedia", "NotAllowedError", "Nothing was shared"],
  ["the microphone is blocked", "getUserMedia", "NotAllowedError", "blocking the microphone"],
  ["there is no microphone", "getUserMedia", "NotFoundError", "No microphone was found"],
] as const) {
  test(`explains when ${what}`, async ({ page }) => {
    await page.addInitScript(([m, n]) => {
      navigator.mediaDevices[m] = () => Promise.reject(new DOMException("", n));
    }, [method, name] as const);
    await page.goto("/");
    await startButton(page).click();
    await expect(page.getByText(text)).toBeVisible();
    await expect(startButton(page)).toBeEnabled();
  });
}

test("says a computer is needed where the screen cannot be recorded", async ({ page }) => {
  await page.addInitScript(() => {
    // @ts-expect-error simulating a browser without screen capture
    MediaDevices.prototype.getDisplayMedia = undefined;
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Recording needs a computer" })).toBeInViewport();
  await expect(startButton(page)).toBeHidden();
});

for (const [width, height] of [[1366, 640], [853, 480], [1920, 1080], [1280, 720], [1024, 768], [1440, 900], [768, 1024], [390, 844], [360, 640]] as const) {
  test(`fits ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const lines = await page.getByRole("heading", { level: 1 }).evaluate((h) => Math.round(h.clientHeight / Number.parseFloat(getComputedStyle(h).lineHeight)));
    if (width >= 768) expect(lines).toBe(1);
    await page.getByLabel("Camera", { exact: true }).check();
    if (width >= 768 || height >= 844) await expect(startButton(page)).toBeInViewport({ ratio: 1 });
  });
}

test("gives up with a reason when nothing can be seen", async ({ page }) => {
  await page.addInitScript(() => {
    // A canvas never drawn to sends no picture, like a minimised window.
    navigator.mediaDevices.getDisplayMedia = async () => document.createElement("canvas").captureStream(0);
  });
  await page.goto("/");
  await page.getByLabel("Computer sound").uncheck();
  await startButton(page).click();
  await expect(page.getByText("No picture came from what you shared")).toBeVisible({ timeout: 20_000 });
  await expect(startButton(page)).toBeEnabled();
});

/** A shared screen that is red, then blue, then green, changing when told to. */
async function shareColours(page: Page) {
  await page.addInitScript(() => {
    navigator.mediaDevices.getDisplayMedia = async () => {
      const canvas = Object.assign(document.createElement("canvas"), { width: 1280, height: 720 });
      const c = canvas.getContext("2d")!;
      (window as unknown as { colour: string }).colour = "#e00000";
      setInterval(() => {
        c.fillStyle = (window as unknown as { colour: string }).colour;
        c.fillRect(0, 0, 1280, 720);
      }, 33);
      return canvas.captureStream(30);
    };
  });
  await page.goto("/");
  await page.getByLabel("Computer sound").uncheck();
}

async function recordColours(page: Page) {
  await record(page, 3);
  for (const colour of ["#0000e0", "#00b000"]) {
    await page.evaluate((c) => ((window as unknown as { colour: string }).colour = c), colour);
    await page.waitForTimeout(6000);
  }
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(page.getByText(/^Recording saved/)).toBeVisible();
  await expect(page.getByRole("slider", { name: "Trim the start" })).toHaveAttribute("aria-disabled", "false", { timeout: 15_000 });
}

/** Every colour in the file, including any frames a player would be told to skip. */
function coloursIn(file: string): Set<string> {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-ignore_editlist", "1", "-i", file, "-vf", "crop=8:8:8:8,scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
  const found = new Set<string>();
  for (let i = 0; i < raw.length; i += 3) {
    const [r, g, b] = [raw[i]!, raw[i + 1]!, raw[i + 2]!];
    found.add(r > g && r > b ? "red" : g > b ? "green" : "blue");
  }
  return found;
}

async function press(page: Page, handle: string, key: string, times: number) {
  for (let i = 0; i < times; i++) await page.getByRole("slider", { name: handle }).press(key);
}

for (const camera of [false, true]) {
  test(`trims both ends, leaving nothing behind${camera ? ", with the camera" : ""}`, async ({ page }) => {
    await shareColours(page);
    if (camera) await page.getByLabel("Camera", { exact: true }).check();
    await recordColours(page);
    await press(page, "Trim the start", "Shift+ArrowRight", 6);
    await press(page, "Trim the end", "Shift+ArrowLeft", 8);
    const kept = Number(/Keeping 00:(\d\d\.\d)/.exec((await page.getByText(/^Keeping/).textContent())!)![1]);

    // Playing covers only what is kept.
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await page.waitForTimeout(700);
    expect(await page.getByLabel("Your recording", { exact: true }).evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(5.9);
    await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible({ timeout: 10_000 });

    const [download] = await Promise.all([page.waitForEvent("download", { timeout: 30_000 }), page.getByRole("button", { name: "Download trimmed MP4" }).click()]);
    const file = await download.path();
    expect(Math.abs(Number(probe(file).format.duration) - kept)).toBeLessThan(0.3);
    expect([...coloursIn(file)]).toEqual(["blue"]);
    expect(probe(file).streams).toHaveLength(2);

    // Remembered after a reload, and undone in one press.
    await page.waitForTimeout(500);
    await page.reload();
    await expect(page.getByText(/^Keeping/)).toBeVisible();
    await page.getByRole("button", { name: "Reset trim" }).click();
    await expect(page.getByText(/^Keeping/)).toBeHidden();
    await expect(page.getByRole("slider", { name: "Place in the recording" })).toBeFocused();
  });
}

test("trimming only the end is a quick copy", async ({ page }) => {
  await shareColours(page);
  await recordColours(page);
  await page.getByRole("slider", { name: "Place in the recording" }).fill("5");
  await page.getByRole("button", { name: "Cut after" }).click();
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 30_000 }), page.getByRole("button", { name: "Download trimmed MP4" }).click()]);
  const file = await download.path();
  expect(Number(probe(file).format.duration)).toBeCloseTo(5, 0);
  expect(coloursIn(file).has("green")).toBe(false);
  // Chrome records Baseline; anything made again here would be High.
  expect(probe(file).streams.find((v) => v.codec_type === "video")!.profile).toMatch(/Baseline/);
});

test("an untrimmed recording without a camera is copied, not made again", async ({ page }) => {
  await page.goto("/");
  await record(page, 3);
  await page.getByRole("button", { name: "Stop and save" }).click();
  expect((await downloadMp4(page)).streams.find((v) => v.codec_type === "video")!.profile).toMatch(/Baseline/);
});

test("a trim belongs to one recording, and its handles can be dragged", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 2; i++) {
    await record(page, 3);
    await page.getByRole("button", { name: "Stop and save" }).click();
    await expect(page.getByText(/^Recording saved/)).toBeVisible();
    if (i === 0) await page.getByRole("button", { name: "New recording" }).click();
  }
  const handle = page.getByRole("slider", { name: "Trim the start" });
  await expect(handle).toHaveAttribute("aria-disabled", "false", { timeout: 15_000 });
  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x + 12, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 112, box.y + 20, { steps: 5 });
  await page.mouse.up();
  expect(Math.abs((await handle.boundingBox())!.x - box.x - 100)).toBeLessThan(3);
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /Open recording/ }).nth(1).click();
  await expect(page.getByText(/^Keeping/)).toBeHidden();
  await page.getByRole("button", { name: /Open recording/ }).first().click();
  await expect(page.getByText(/^Keeping/)).toBeVisible();
});

test("a failed trimmed MP4 warns that the originals are not trimmed", async ({ page }) => {
  await page.goto("/");
  await record(page, 3);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(page.getByRole("link", { name: /Download MP4/ })).toBeVisible({ timeout: 30_000 });
  await press(page, "Trim the start", "Shift+ArrowRight", 1);
  // Damage the screen video so that no MP4 can be made from it.
  await page.evaluate(async () => {
    const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle("recordings");
    for await (const recording of dir.values()) {
      const file = await (await (recording as FileSystemDirectoryHandle).getFileHandle("screen.webm")).createWritable();
      await file.write("not a video");
      await file.close();
    }
  });
  await page.getByRole("button", { name: "Download trimmed MP4" }).click();
  await expect(page.getByText("These originals still include the parts you cut.")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("link", { name: "Download untrimmed video" })).toHaveAttribute("download", /untrimmed/);
});

test("plays a recording whose length cannot be found", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLMediaElement.prototype, "duration", { get: () => Infinity });
  });
  await page.goto("/");
  await record(page, 4);
  await page.close({ runBeforeUnload: false });
  const next = await page.context().newPage();
  await next.addInitScript(() => {
    Object.defineProperty(HTMLMediaElement.prototype, "duration", { get: () => Infinity });
  });
  await next.goto("/");
  await next.getByRole("button", { name: /Open recording/ }).click();
  await expect(next.getByText("This recording can't be trimmed")).toBeVisible({ timeout: 20_000 });
  const at = () => next.getByLabel("Your recording", { exact: true }).evaluate((v: HTMLVideoElement) => v.currentTime);
  await next.getByRole("button", { name: "Play", exact: true }).click();
  await next.waitForTimeout(1200);
  await next.getByRole("button", { name: "Pause", exact: true }).click();
  const paused = await at();
  expect(paused).toBeGreaterThan(0.5);
  await next.getByRole("button", { name: "Play", exact: true }).click();
  await next.waitForTimeout(400);
  expect(await at()).toBeGreaterThan(paused);
});

test("renames a recording, and downloads it under that name from the start page", async ({ page }) => {
  await page.goto("/");
  await record(page, 2);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await page.getByRole("button", { name: /^Rename recording/ }).click();
  await page.getByLabel("Name").fill("Maths: lesson 3");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Maths: lesson 3")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Rename recording/ })).toBeFocused();
  await page.getByRole("button", { name: "New recording" }).click();
  await expect(page.getByText("Maths: lesson 3").first()).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 20_000 }), page.getByRole("button", { name: "Download: Maths: lesson 3" }).click()]);
  expect(download.suggestedFilename()).toBe("Maths- lesson 3.mp4");
  expect(probe(await download.path()).streams).toHaveLength(2);
  await page.reload();
  await expect(page.getByText("Maths: lesson 3").first()).toBeVisible();
  // Leaving the name empty goes back to the date.
  await page.getByRole("button", { name: /^Rename recording/ }).click();
  await page.getByLabel("Name").fill("");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Maths: lesson 3")).toBeHidden();
});

test("the download from the start page keeps a saved trim", async ({ page }) => {
  await page.goto("/");
  await record(page, 5);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(page.getByRole("slider", { name: "Trim the start" })).toHaveAttribute("aria-disabled", "false", { timeout: 15_000 });
  await press(page, "Trim the start", "Shift+ArrowRight", 3);
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "New recording" }).click();
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 30_000 }), page.getByRole("button", { name: /^Download:/ }).click()]);
  expect(Number(probe(await download.path()).format.duration)).toBeLessThan(3.5);
});

test("Record again starts another straight away", async ({ page }) => {
  await page.goto("/");
  await record(page, 2);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await page.getByRole("button", { name: "Record again" }).click();
  await expect(page.getByRole("button", { name: "Stop and save" })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(page.getByRole("heading", { name: "All recordings (2)" })).toBeVisible();
});

test("floating controls pause and stop the recording", async ({ page, context }) => {
  await page.goto("/");
  await record(page, 2);
  const [small] = await Promise.all([context.waitForEvent("page"), page.getByRole("button", { name: "Keep these controls on top" }).click()]);
  await small.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  await expect(small.getByText("Paused")).toBeVisible();
  expect(await small.evaluate(() => getComputedStyle(document.body.firstElementChild!).backgroundColor)).toBe("rgb(31, 122, 77)");
  await small.getByRole("button", { name: "Resume" }).click();
  await small.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByText(/^Recording saved/)).toBeVisible();
  await expect.poll(() => small.isClosed()).toBe(true);
});

test("the options sit beside Start, never move it, and are remembered", async ({ page }) => {
  await page.goto("/");
  const start = (await startButton(page).boundingBox())!;
  const microphone = page.getByLabel("Microphone");
  await expect(microphone).toBeChecked();
  expect((await microphone.boundingBox())!.x).toBeGreaterThan(start.x + start.width);
  await microphone.uncheck();
  expect((await startButton(page).boundingBox())!.y).toBe(start.y);
  await page.waitForTimeout(500);
  await page.reload();
  await expect(microphone).not.toBeChecked();
});

test("a saved recording's card shows a picture, not a black box", async ({ page }) => {
  await page.goto("/");
  await record(page, 3);
  await page.getByRole("button", { name: "Stop and save" }).click();
  await expect(page.getByRole("heading", { name: "All recordings (1)" })).toBeVisible();
  // The fake screen is bright green, so a painted frame has a bright pixel in its middle.
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const video = document.querySelector<HTMLVideoElement>("li video[aria-hidden='true']");
          if (!video || video.readyState < 2) return 0;
          const canvas = document.createElement("canvas");
          canvas.width = 8;
          canvas.height = 8;
          const context = canvas.getContext("2d")!;
          context.drawImage(video, 0, 0, 8, 8);
          const [r = 0, g = 0, b = 0] = context.getImageData(4, 4, 1, 1).data;
          return r + g + b;
        }),
      { timeout: 10_000 },
    )
    .toBeGreaterThan(60);
});
