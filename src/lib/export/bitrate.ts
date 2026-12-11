/** Making a video again loses a little each time, so it gets more room than it had. */
const HEADROOM = 1.5;
const LOWEST = 1_000_000;
const HIGHEST = 40_000_000;

/** Bits per second that keep a video looking as it did without making it needlessly big. */
export function bitrateLike(bytes: number, seconds: number): number {
  if (!(seconds > 0)) return HIGHEST;
  return Math.round(Math.min(HIGHEST, Math.max(LOWEST, (HEADROOM * 8 * bytes) / seconds)));
}
