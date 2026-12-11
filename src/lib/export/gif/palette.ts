/** Colours are counted in groups of nearby ones: 32 steps each of red, green and blue. */
const GROUPS = 1 << 15;

export const groupOf = (r: number, g: number, b: number) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);

const redOf = (group: number) => group >> 10;
const greenOf = (group: number) => (group >> 5) & 31;
const blueOf = (group: number) => group & 31;
const CHANNELS = [redOf, greenOf, blueOf];

interface Box {
  groups: number[];
  pixels: number;
  /** The channel its colours differ in most. */
  channel: (group: number) => number;
  /** How much splitting it would help. */
  worth: number;
}

export interface Palette {
  /** Red, green and blue of each colour in turn. */
  colors: Uint8Array;
  /** Which colour each group became. */
  indexOf: Uint8Array;
}

/** Picks the best few colours for some pixels. Fed one pixel at a time, then asked once. */
export class PaletteMaker {
  private readonly count = new Uint32Array(GROUPS);
  private readonly red = new Uint32Array(GROUPS);
  private readonly green = new Uint32Array(GROUPS);
  private readonly blue = new Uint32Array(GROUPS);

  add(r: number, g: number, b: number) {
    const group = groupOf(r, g, b);
    this.count[group]!++;
    this.red[group]! += r;
    this.green[group]! += g;
    this.blue[group]! += b;
  }

  /** Splits the colours in two, again and again, wherever it helps the most. */
  make(most: number): Palette {
    const groups: number[] = [];
    for (let group = 0; group < GROUPS; group++) if (this.count[group]! > 0) groups.push(group);
    const boxes = [this.box(groups)];
    while (boxes.length < most) {
      let best = 0;
      for (let i = 1; i < boxes.length; i++) if (boxes[i]!.worth > boxes[best]!.worth) best = i;
      const box = boxes[best]!;
      if (box.worth === 0) break;
      const [low, high] = this.split(box);
      boxes[best] = low;
      boxes.push(high);
    }

    const colors = new Uint8Array(3 * boxes.length);
    const indexOf = new Uint8Array(GROUPS);
    boxes.forEach(({ groups, pixels }, i) => {
      let [r, g, b] = [0, 0, 0];
      for (const group of groups) {
        indexOf[group] = i;
        r += this.red[group]!;
        g += this.green[group]!;
        b += this.blue[group]!;
      }
      colors.set([Math.round(r / pixels), Math.round(g / pixels), Math.round(b / pixels)], 3 * i);
    });
    return { colors, indexOf };
  }

  private box(groups: number[]): Box {
    let pixels = 0;
    for (const group of groups) pixels += this.count[group]!;
    let widest = 0;
    let channel = redOf;
    for (const of of CHANNELS) {
      let [low, high] = [31, 0];
      for (const group of groups) {
        low = Math.min(low, of(group));
        high = Math.max(high, of(group));
      }
      if (high - low > widest) [widest, channel] = [high - low, of];
    }
    return { groups, pixels, channel, worth: widest * widest * Math.sqrt(pixels) };
  }

  private split({ groups, pixels, channel }: Box): [Box, Box] {
    const sorted = groups.sort((a, b) => channel(a) - channel(b));
    let before = 0;
    let at = 0;
    // Never all of them on one side.
    do before += this.count[sorted[at++]!]!;
    while (at < sorted.length - 1 && before < pixels / 2);
    return [this.box(sorted.slice(0, at)), this.box(sorted.slice(at))];
  }
}
