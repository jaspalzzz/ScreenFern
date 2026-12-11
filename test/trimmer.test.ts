import { describe, expect, it } from "vitest";
import { formatExact, parseTime } from "../src/features/recorder/format";
import { trimmedName } from "../src/features/trimmer/file-name";
import { bitrateLike } from "../src/lib/export/bitrate";

describe("typed times", () => {
  it.each([["64.5", 64.5], ["1:04.5", 64.5], ["1:01:04", 3664], [" 00:07 ", 7], ["3,5", 3.5], ["0", 0]])("reads %s", (text, seconds) => {
    expect(parseTime(text)).toBe(seconds);
  });

  it.each(["", "abc", "-3", "1:", ":4", "1:2:3:4", "1.2.3"])("refuses %j", (text) => {
    expect(parseTime(text)).toBeNull();
  });

  it.each([0, 4.2, 75.9, 3725.3])("reads back what is shown for %d", (seconds) => {
    expect(parseTime(formatExact(seconds))).toBeCloseTo(seconds, 5);
  });
});

describe("the trimmed file's name", () => {
  it.each([["holiday.mov", "holiday-trimmed.mp4"], ["a.b.mp4", "a.b-trimmed.mp4"], ["clip", "clip-trimmed.mp4"], [".mov", ".mov-trimmed.mp4"]])("%s", (from, to) => {
    expect(trimmedName(from)).toBe(to);
  });
});

describe("bitrateLike", () => {
  it("gives a video a little more than it had", () => {
    expect(bitrateLike(10_000_000, 10)).toBe(12_000_000);
  });

  it("stays within reason", () => {
    expect(bitrateLike(1000, 60)).toBe(1_000_000);
    expect(bitrateLike(1e9, 10)).toBe(40_000_000);
    expect(bitrateLike(1e9, 0)).toBe(40_000_000);
  });
});
