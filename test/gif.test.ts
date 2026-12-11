import { describe, expect, it } from "vitest";
import { firstPart, gifName, isTooLong } from "../src/features/gif/settings";
import { GifEncoder } from "../src/lib/export/gif/encoder";
import { compress } from "../src/lib/export/gif/lzw";
import { PaletteMaker, groupOf } from "../src/lib/export/gif/palette";

/** An ordinary GIF reader's way of undoing the compression. */
function expand(bytes: Uint8Array): number[] {
  const min = bytes[0]!;
  const data: number[] = [];
  for (let at = 1; bytes[at]!; at += bytes[at]! + 1) data.push(...bytes.subarray(at + 1, at + 1 + bytes[at]!));
  const [clear, end] = [1 << min, (1 << min) + 1];
  const out: number[] = [];
  let [bit, size] = [0, min + 1];
  let table: number[][] = [];
  let last: number[] | null = null;
  for (;;) {
    let code = 0;
    for (let i = 0; i < size; i++, bit++) code |= ((data[bit >> 3]! >> (bit & 7)) & 1) << i;
    if (bit > 8 * data.length) throw new Error("ran past the end");
    if (code === end) return out;
    if (code === clear) {
      table = Array.from({ length: end + 1 }, (_, i) => [i]);
      size = min + 1;
      last = null;
      continue;
    }
    if (last && table.length < 4096) table.push([...last, (table[code] ?? last)[0]!]);
    const run: number[] = table[code]!;
    out.push(...run);
    last = run;
    if (table.length === 1 << size && size < 12) size++;
  }
}

/** The same numbers every time. */
function noise(length: number, below: number): Uint8Array {
  let seed = 1;
  return Uint8Array.from({ length }, () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return (seed >> 12) % below;
  });
}

describe("compress", () => {
  it.each([
    ["one pixel", Uint8Array.of(3), 2],
    ["all the same", new Uint8Array(100_000), 2],
    ["noise, enough to start over many times", noise(60_000, 256), 8],
    ["a few colours", noise(20_000, 5), 3],
    ["stripes", Uint8Array.from({ length: 9000 }, (_, i) => (i >> 4) % 16), 4],
  ])("can be read back: %s", (_, pixels, bits) => {
    expect(expand(compress(pixels, bits))).toEqual([...pixels]);
  });

  it("can be read back at every length, whichever bit it ends on", () => {
    const pixels = noise(700, 4);
    for (let length = 1; length <= pixels.length; length++) {
      expect(expand(compress(pixels.subarray(0, length), 2))).toEqual([...pixels.subarray(0, length)]);
    }
  });
});

describe("PaletteMaker", () => {
  it("keeps every colour when there are few", () => {
    const maker = new PaletteMaker();
    const colors = [[255, 0, 0], [0, 255, 0], [12, 34, 200]] as const;
    for (const [r, g, b] of colors) maker.add(r, g, b);
    const { colors: made, indexOf } = maker.make(255);
    for (const [r, g, b] of colors) {
      const i = 3 * indexOf[groupOf(r, g, b)]!;
      expect([...made.subarray(i, i + 3)]).toEqual([r, g, b]);
    }
  });

  it("never makes more than it was asked for, and stays close", () => {
    const maker = new PaletteMaker();
    const pixels = noise(30_000, 256);
    for (let i = 0; i < pixels.length; i += 3) maker.add(pixels[i]!, pixels[i + 1]!, pixels[i + 2]!);
    const { colors, indexOf } = maker.make(255);
    expect(colors.length / 3).toBe(255);
    let off = 0;
    for (let i = 0; i < pixels.length; i++) off += Math.abs(pixels[i]! - colors[3 * indexOf[groupOf(pixels[i - (i % 3)]!, pixels[i - (i % 3) + 1]!, pixels[i - (i % 3) + 2]!)]! + (i % 3)]!);
    expect(off / pixels.length).toBeLessThan(16);
  });
});

describe("GifEncoder", () => {
  const solid = (r: number, g: number, b: number, size = 16) => Uint8ClampedArray.from({ length: 4 * size }, (_, i) => [r, g, b, 255][i % 4]!);
  const delay = (bytes: Uint8Array) => bytes[4]! + 256 * bytes[5]!;
  const part = (bytes: Uint8Array) => [9, 11, 13, 15].map((at) => bytes[at]! + 256 * bytes[at + 1]!);

  it("says its size, and to play for ever", () => {
    const bytes = new GifEncoder(300, 2).start();
    expect(String.fromCharCode(...bytes.subarray(0, 6))).toBe("GIF89a");
    expect([...bytes.subarray(6, 10)]).toEqual([44, 1, 2, 0]);
    expect(String.fromCharCode(...bytes)).toContain("NETSCAPE2.0");
  });

  it("shows a frame for longer rather than save it twice", () => {
    const gif = new GifEncoder(4, 4);
    expect(gif.add(solid(9, 9, 9), 0)).toBeNull();
    expect(gif.add(solid(9, 9, 9), 10)).toBeNull();
    const bytes = gif.add(solid(200, 9, 9), 20)!;
    expect(delay(bytes)).toBe(20);
    expect(part(bytes)).toEqual([0, 0, 4, 4]);
  });

  it("saves only the part that changed", () => {
    const gif = new GifEncoder(4, 4);
    gif.add(solid(0, 0, 0), 0);
    const next = solid(0, 0, 0);
    next.set([255, 255, 255], 4 * (4 * 2 + 1));
    gif.add(next, 10);
    const bytes = gif.finish(15);
    expect(part(bytes)).toEqual([1, 2, 1, 1]);
    expect(delay(bytes)).toBe(5);
    expect(bytes.at(-1)).toBe(0x3b);
  });

  it("notices a slow fade in the end", () => {
    const gif = new GifEncoder(4, 4);
    gif.add(solid(0, 0, 0), 0);
    let saved = 0;
    for (let i = 1; i <= 60; i++) if (gif.add(solid(i, i, i), 10 * i)) saved++;
    expect(saved).toBeGreaterThan(8);
  });
});

describe("GIF settings", () => {
  it("starts with all of a short video, and ten seconds of a long one", () => {
    expect(firstPart(6)).toEqual({ start: 0, end: null });
    expect(firstPart(90)).toEqual({ start: 0, end: 10 });
  });

  it("refuses more than 30 seconds", () => {
    expect(isTooLong({ start: 5, end: 35 }, 90)).toBe(false);
    expect(isTooLong({ start: 5, end: 36 }, 90)).toBe(true);
    expect(isTooLong({ start: 0, end: null }, 90)).toBe(true);
  });

  it("names the file after the video", () => {
    expect(gifName("my.clip.mov")).toBe("my.clip.gif");
  });
});
