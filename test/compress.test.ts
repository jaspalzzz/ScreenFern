import { describe, expect, it } from "vitest";
import { parseMb, presetsFor } from "../src/features/compressor/sizes";
import { firstPlan, nextPlan, smallestBytes, type SourceVideo, type Try } from "../src/lib/export/compress/plan";

const MB = 1e6;
const HD: SourceVideo = { seconds: 60, width: 1920, height: 1080, framesPerSecond: 30, hasSound: true };
const bytesOf = (source: SourceVideo, picture: number, sound: number) => ((picture + sound) * source.seconds) / 8;

describe("firstPlan", () => {
  it("aims just under the size asked for", () => {
    const { picture, sound } = firstPlan(HD, 20 * MB);
    const bytes = bytesOf(HD, picture, sound);
    expect(bytes).toBeLessThan(20 * MB);
    expect(bytes).toBeGreaterThan(0.95 * 20 * MB);
  });

  it("keeps the picture whole when there is room, and shrinks it when there isn't", () => {
    expect(firstPlan(HD, 25 * MB).scale).toBe(1);
    const { scale } = firstPlan(HD, 5 * MB);
    expect(scale).toBeLessThan(0.6);
    expect(scale).toBeGreaterThan(0.2);
  });

  it("gives up 60 pictures a second only when room is short", () => {
    const smooth = { ...HD, framesPerSecond: 60 };
    expect(firstPlan(smooth, 60 * MB).framesPerSecond).toBe(60);
    expect(firstPlan(smooth, 10 * MB).framesPerSecond).toBe(30);
  });

  it("spends nothing on sound when there is none", () => {
    expect(firstPlan({ ...HD, hasSound: false }, 10 * MB).sound).toBe(0);
  });
});

describe("nextPlan", () => {
  const plan = firstPlan(HD, 10 * MB);

  it("stops once it is within 5% under", () => {
    expect(nextPlan(HD, 10 * MB, [{ plan, bytes: 9.6 * MB }])).toBeNull();
  });

  it("never settles for over", () => {
    expect(nextPlan(HD, 10 * MB, [{ plan, bytes: 10.01 * MB }])!.picture).toBeLessThan(plan.picture);
  });

  it("uses spare room for more pixels", () => {
    const next = nextPlan(HD, 10 * MB, [{ plan, bytes: 2 * MB }])!;
    expect(next.scale).toBeGreaterThan(plan.scale);
    expect(next.picture).toBeGreaterThan(plan.picture);
  });

  it("stops when more room makes no difference", () => {
    const full = { ...plan, scale: 1 };
    expect(nextPlan(HD, 10 * MB, [{ plan: full, bytes: 3 * MB }, { plan: full, bytes: 3.05 * MB }])).toBeNull();
  });

  // Browsers miss by different amounts, always the same way for the same video.
  it.each([0.6, 0.8, 1.15, 1.5, 2.5])("gets within 5%% of an encoder that makes %s times what it was told", (miss) => {
    const tries: Try[] = [];
    for (let i = 0; i < 5; i++) {
      const next = nextPlan(HD, 10 * MB, tries);
      if (!next) break;
      // Browsers refuse anything else.
      expect(Number.isInteger(next.picture)).toBe(true);
      tries.push({ plan: next, bytes: bytesOf(HD, next.picture * miss, next.sound) });
    }
    const { bytes } = tries.at(-1)!;
    expect(bytes).toBeLessThanOrEqual(10 * MB);
    expect(bytes).toBeGreaterThanOrEqual(9.5 * MB);
    expect(tries.length).toBeLessThanOrEqual(3);
  });
});

it("knows how small a video can get", () => {
  expect(smallestBytes(600)).toBeGreaterThan(14 * MB);
  expect(smallestBytes(600)).toBeLessThan(16 * MB);
});

describe("the sizes offered", () => {
  it("only offers ones that make the video smaller, and none twice", () => {
    expect(presetsFor(36 * MB).map(({ mb }) => mb)).toEqual(["18", "10", "9"]);
    expect(presetsFor(8 * MB).map(({ mb }) => mb)).toEqual(["4", "2"]);
  });

  it("never offers a size the video can't reach, so a small video doesn't open on an error", () => {
    // A 236 KB, 4-second clip: half would be 0.1 MB, below the smallest it can get.
    const smallest = smallestBytes(4);
    const offered = presetsFor(236_000, smallest);
    expect(offered.length).toBeGreaterThan(0);
    for (const { mb } of offered) {
      expect(Number(mb) * MB).toBeGreaterThanOrEqual(smallest);
      expect(Number(mb) * MB).toBeLessThan(236_000);
    }
  });

  it("offers nothing when the video is already as small as it can get", () => {
    expect(presetsFor(smallestBytes(60), smallestBytes(60))).toEqual([]);
  });

  it("reads sizes however they are typed", () => {
    expect(parseMb("8")).toBe(8 * MB);
    expect(parseMb(" 2,5 mb ")).toBe(2.5 * MB);
    for (const bad of ["", "0", "big", "-3", "1e9"]) expect(parseMb(bad)).toBeNull();
  });
});
