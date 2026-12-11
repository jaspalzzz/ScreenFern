/** Works out how to make a video that ends up a given size. No browser encoder lands exactly, so it takes a few tries. */

export interface SourceVideo {
  seconds: number;
  width: number;
  height: number;
  framesPerSecond: number;
  hasSound: boolean;
}

export interface Plan {
  /** Bits per second, always whole. */
  picture: number;
  sound: number;
  /** 1 keeps the picture as many pixels across as it was. */
  scale: number;
  framesPerSecond: number;
}

/** Close enough to what was asked for. */
const NEAR = 0.95;
/** What each try aims for, so that a near miss still fits. */
const AIM = 0.975;
/** Bits for each pixel of each picture. With fewer, H.264 turns to blocks, and a smaller picture looks better. */
const BITS_PER_PIXEL = 0.045;
const SMALLEST_SCALE = 0.2;
/** Shrinking a picture this slightly only blurs it. */
const NOT_WORTH_SHRINKING = 0.9;
const NORMAL_FPS = 30;
const LOWEST_PICTURE = 100_000;
const GOOD_SOUND = 128_000;
/** Windows makes no AAC sound lower than this. */
const LOWEST_SOUND = 96_000;

const soundFor = (total: number) => (total > 1_000_000 ? GOOD_SOUND : LOWEST_SOUND);

function scaleFor({ width, height }: SourceVideo, picture: number, framesPerSecond: number): number {
  const scale = Math.sqrt(picture / (BITS_PER_PIXEL * framesPerSecond * width * height));
  return scale > NOT_WORTH_SHRINKING ? 1 : Math.max(SMALLEST_SCALE, scale);
}

/** The smallest a video this long can get without falling apart. */
export function smallestBytes(seconds: number): number {
  return ((LOWEST_PICTURE + LOWEST_SOUND) * seconds) / 8 / AIM;
}

export function firstPlan(source: SourceVideo, targetBytes: number): Plan {
  const total = (AIM * 8 * targetBytes) / source.seconds;
  const sound = source.hasSound ? soundFor(total) : 0;
  const picture = Math.max(LOWEST_PICTURE, total - sound);
  const fullRate = scaleFor(source, picture, source.framesPerSecond);
  // Very smooth movement is the first thing to go when room is short.
  const framesPerSecond = fullRate < 1 ? Math.min(NORMAL_FPS, source.framesPerSecond) : source.framesPerSecond;
  return { picture: Math.round(picture), sound, framesPerSecond, scale: scaleFor(source, picture, framesPerSecond) };
}

export interface Try {
  plan: Plan;
  bytes: number;
}

/** What to try next, or null when the best so far is as good as it will get. */
export function nextPlan(source: SourceVideo, targetBytes: number, tries: Try[]): Plan | null {
  const last = tries.at(-1);
  if (!last) return firstPlan(source, targetBytes);
  const { plan, bytes } = last;
  const fits = bytes <= targetBytes;
  if (fits && bytes >= NEAR * targetBytes) return null;

  // More room changed nothing, so the picture is already as good as this browser makes it.
  const before = tries.at(-2);
  if (fits && before && before.bytes <= targetBytes && plan.scale === 1 && bytes < before.bytes * 1.05) return null;

  const soundBytes = (plan.sound * source.seconds) / 8;
  const ratio = Math.max(0.1, AIM * targetBytes - soundBytes) / Math.max(1, bytes - soundBytes);
  // Between one that was too big and one that fitted, go half way: anything bolder would bounce between them.
  const opposite = tries.findLast((t) => t.bytes <= targetBytes !== fits);
  const picture = opposite ? Math.sqrt(plan.picture * opposite.plan.picture) : plan.picture * Math.min(3, Math.max(0.25, ratio));
  const scale = fits
    ? // It came out small because it's easy to pack, so there is room for more pixels.
      Math.min(1, plan.scale * Math.sqrt(Math.max(1, ratio)))
    : Math.min(plan.scale, scaleFor(source, picture, plan.framesPerSecond));
  return { ...plan, picture: Math.round(picture), scale: scale > NOT_WORTH_SHRINKING ? 1 : scale };
}
