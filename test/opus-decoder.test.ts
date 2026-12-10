import { describe, expect, it } from "vitest";
import { opusSeconds } from "../src/lib/export/opus-decoder";

const first = (config: number, arrangement: number) => (config << 3) | arrangement;

describe("opusSeconds", () => {
  it.each([
    ["Chrome's 60 ms of three 20 ms frames", [first(31, 3), 3], 0.06],
    ["Firefox's 20 ms", [first(31, 0)], 0.02],
    ["two frames", [first(31, 1)], 0.04],
    ["two frames of different sizes", [first(30, 2)], 0.02],
    ["a 2.5 ms frame", [first(16, 0)], 0.0025],
    ["speech, 60 ms", [first(3, 0)], 0.06],
    ["speech and music together, 20 ms", [first(13, 0)], 0.02],
    ["six frames with variable sizes", [first(27, 3), 0x86], 0.12],
    ["nothing", [], 0],
  ])("%s", (_, bytes, seconds) => {
    expect(opusSeconds(new Uint8Array(bytes))).toBeCloseTo(seconds, 6);
  });
});
