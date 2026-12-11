import { compress } from "./lzw";
import { PaletteMaker, groupOf } from "./palette";

/** A pixel that has changed by no more than this, in all, is left as it is. It makes a GIF far smaller. */
const SAME = 12;
/** Colours in one frame. One more is kept for "leave this pixel as it was". */
const MOST_COLORS = 255;
const UNCHANGED = 0;
/** Where a frame's bytes say how long it is shown for. */
const DELAY_AT = 4;
/** Browsers slow down anything quicker. */
const SHORTEST_CS = 2;

const twoBytes = (n: number) => [n & 255, n >> 8];

/** Writes a GIF that plays for ever, saving only the part of each frame that changed. Times are in hundredths of a second. */
export class GifEncoder {
  /** Each pixel as it was when last drawn. */
  private readonly drawn: Uint8ClampedArray;
  /** The latest frame, waiting to learn how long it is shown for. */
  private waiting: { time: number; bytes: Uint8Array<ArrayBuffer> } | null = null;

  constructor(
    private readonly width: number,
    private readonly height: number,
  ) {
    this.drawn = new Uint8ClampedArray(4 * width * height);
  }

  start(): Uint8Array<ArrayBuffer> {
    const text = (s: string) => [...s].map((c) => c.charCodeAt(0));
    return new Uint8Array([
      ...text("GIF89a"), ...twoBytes(this.width), ...twoBytes(this.height), 0x70, 0, 0,
      // Repeat for ever.
      0x21, 0xff, 11, ...text("NETSCAPE2.0"), 3, 1, 0, 0, 0,
    ]);
  }

  /** Takes the next frame, as red, green, blue and alpha, and gives back any bytes that are now settled. */
  add(pixels: Uint8ClampedArray, time: number): Uint8Array<ArrayBuffer> | null {
    const bytes = this.draw(pixels);
    if (!bytes) return null;
    const done = this.settle(time);
    this.waiting = { time, bytes };
    return done;
  }

  finish(time: number): Uint8Array<ArrayBuffer> {
    const last = this.settle(time) ?? new Uint8Array();
    const bytes = new Uint8Array(last.length + 1);
    bytes.set(last);
    bytes[last.length] = 0x3b;
    return bytes;
  }

  private settle(now: number): Uint8Array<ArrayBuffer> | null {
    if (!this.waiting) return null;
    const { time, bytes } = this.waiting;
    this.waiting = null;
    bytes.set(twoBytes(Math.max(SHORTEST_CS, now - time)), DELAY_AT);
    return bytes;
  }

  /** Null when nothing changed. */
  private draw(pixels: Uint8ClampedArray): Uint8Array<ArrayBuffer> | null {
    const { width, height, drawn } = this;
    const first = this.waiting === null;
    const changed = new Uint8Array(width * height);
    let [left, top, right, bottom] = [width, height, -1, -1];
    const maker = new PaletteMaker();
    for (let y = 0, i = 0; y < height; y++) {
      for (let x = 0; x < width; x++, i++) {
        const at = 4 * i;
        const [r, g, b] = [pixels[at]!, pixels[at + 1]!, pixels[at + 2]!];
        if (!first && Math.abs(r - drawn[at]!) + Math.abs(g - drawn[at + 1]!) + Math.abs(b - drawn[at + 2]!) <= SAME) continue;
        changed[i] = 1;
        maker.add(r, g, b);
        drawn[at] = r;
        drawn[at + 1] = g;
        drawn[at + 2] = b;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        bottom = y;
      }
    }
    if (right < 0) return null;

    const { colors, indexOf } = maker.make(MOST_COLORS);
    const [w, h] = [right - left + 1, bottom - top + 1];
    const indexes = new Uint8Array(w * h);
    for (let y = 0, to = 0; y < h; y++) {
      for (let x = 0, i = (top + y) * width + left; x < w; x++, i++, to++) {
        const at = 4 * i;
        indexes[to] = changed[i] ? 1 + indexOf[groupOf(pixels[at]!, pixels[at + 1]!, pixels[at + 2]!)]! : UNCHANGED;
      }
    }
    const bits = Math.max(2, Math.ceil(Math.log2(1 + colors.length / 3)));
    const table = new Uint8Array(3 << bits);
    table.set(colors, 3);
    const data = compress(indexes, bits);

    const head = [
      // Keep what is under it, and let colour 0 show that through. The two zeros are the delay.
      0x21, 0xf9, 4, 0x05, 0, 0, UNCHANGED, 0,
      0x2c, ...twoBytes(left), ...twoBytes(top), ...twoBytes(w), ...twoBytes(h), 0x80 | (bits - 1),
    ];
    const bytes = new Uint8Array(head.length + table.length + data.length);
    bytes.set(head);
    bytes.set(table, head.length);
    bytes.set(data, head.length + table.length);
    return bytes;
  }
}
