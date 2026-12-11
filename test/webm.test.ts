import { describe, expect, it } from "vitest";
import { isWebm, mp4Name } from "../src/features/converter/webm";

describe("isWebm", () => {
  it.each([["a.webm", ""], ["A.WEBM", ""], ["clip", "video/webm"], ["clip", "video/webm;codecs=vp9"]])("takes %s %s", (name, type) => {
    expect(isWebm({ name, type })).toBe(true);
  });

  it.each([["a.mp4", "video/mp4"], ["webm", ""], ["a.webm.txt", "text/plain"], ["song.weba", "audio/webm"]])("refuses %s %s", (name, type) => {
    expect(isWebm({ name, type })).toBe(false);
  });
});

it.each([["a.webm", "a.mp4"], ["my.clip.WebM", "my.clip.mp4"], ["clip", "clip.mp4"]])("%s becomes %s", (from, to) => {
  expect(mp4Name(from)).toBe(to);
});
