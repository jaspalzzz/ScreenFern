import { afterEach, describe, expect, it, vi } from "vitest";
import { fileNameFor, formatBytes, formatTime } from "../src/features/recorder/format";
import { PROBLEM_TEXT, problemFrom } from "../src/features/recorder/messages";
import { CaptureError, fromDeviceError, fromScreenError } from "../src/lib/capture/errors";
import { Stopwatch } from "../src/lib/capture/stopwatch";
import { StorageWriteError } from "../src/lib/storage/writer";

const domError = (name: string) => new DOMException("x", name);

afterEach(() => vi.unstubAllGlobals());

describe("Stopwatch", () => {
  it("leaves pauses out of the recorded time", () => {
    let now = 0;
    const watch = new Stopwatch(() => now);
    expect(watch.elapsedMs).toBe(0);
    watch.start();
    now = 5000;
    watch.pause();
    now = 60_000;
    expect(watch.elapsedMs).toBe(5000);
    watch.start();
    watch.start();
    now = 62_000;
    expect(watch.elapsedMs).toBe(7000);
  });
});

describe("capture errors", () => {
  it.each([
    ["NotAllowedError", true, "not-shared"],
    ["AbortError", true, "not-shared"],
    ["NotReadableError", true, "sound-unavailable"],
    ["NotReadableError", false, "unknown"],
    ["TypeError", true, "unknown"],
  ])("screen %s (sound %s) is %s", (name, sound, problem) => {
    expect(fromScreenError(domError(name), sound).problem).toBe(problem);
  });

  it.each([
    ["NotAllowedError", "microphone-blocked"],
    ["NotFoundError", "microphone-missing"],
    ["NotReadableError", "device-busy"],
    ["OverconstrainedError", "unknown"],
  ])("microphone %s is %s", (name, problem) => {
    expect(fromDeviceError(domError(name), "microphone").problem).toBe(problem);
  });

  it("names the camera when the camera is the problem", () => {
    expect(fromDeviceError(domError("NotAllowedError"), "camera").problem).toBe("camera-blocked");
  });
});

describe("problemFrom", () => {
  it("tells a full disk from other failures", () => {
    expect(problemFrom(new StorageWriteError("QuotaExceededError", ""))).toBe("storage-full");
    expect(problemFrom(new StorageWriteError("NoModificationAllowedError", ""))).toBe("storage-failed");
    expect(problemFrom(new CaptureError("camera-missing"))).toBe("camera-missing");
    expect(problemFrom("odd")).toBe("unknown");
  });

  it("never promises more than we can keep", () => {
    for (const text of Object.values(PROBLEM_TEXT)) expect(text).not.toMatch(/never lose|no limit/i);
  });
});

describe("formatting", () => {
  it("shows times", () => {
    expect([0, 64, 3599, 3664, -2].map(formatTime)).toEqual(["00:00", "01:04", "59:59", "1:01:04", "00:00"]);
  });

  it("shows sizes", () => {
    expect([0, 1, 812_000_000, 2_340_000_000].map(formatBytes)).toEqual(["0 KB", "1 KB", "812 MB", "2.3 GB"]);
  });

  it("names files without characters Windows refuses", () => {
    expect(fileNameFor({ createdAt: "2026-12-10T06:05:00.000Z" }, "mp4")).toMatch(/^ScreenFern 2026-12-\d\d \d\d\.\d\d\.mp4$/);
  });
});
