import { describe, expect, it } from "vitest";
import { extensionFor, pickVideoFormat } from "../src/lib/capture/formats";

describe("pickVideoFormat", () => {
  it("prefers H.264 in WebM, which loses least in a crash and needs no re-encoding", () => {
    expect(pickVideoFormat(() => true)).toBe("video/webm;codecs=avc1,opus");
  });

  it("falls back to VP9 WebM, then MP4", () => {
    expect(pickVideoFormat((t) => !t.includes("avc1"))).toBe("video/webm;codecs=vp9,opus");
    expect(pickVideoFormat((t) => t.startsWith("video/mp4"))).toBe("video/mp4;codecs=avc1,mp4a.40.2");
  });

  it("returns null when nothing can be recorded", () => {
    expect(pickVideoFormat(() => false)).toBeNull();
  });
});

it("names files by container", () => {
  expect(extensionFor("video/mp4;codecs=avc1")).toBe("mp4");
  expect(extensionFor("video/webm;codecs=avc1,opus")).toBe("webm");
});
