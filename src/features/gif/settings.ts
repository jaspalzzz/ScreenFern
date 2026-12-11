import { keptPart, type Trim } from "@/lib/export/trim";

export const GIF_SIZES = { small: 320, medium: 480, large: 640 } as const;
export const GIF_SPEEDS = { normal: 10, smooth: 20 } as const;
export type GifSize = keyof typeof GIF_SIZES;
export type GifSpeed = keyof typeof GIF_SPEEDS;

/** Longer ones get too big to be any use. */
export const LONGEST_SECONDS = 30;
/** Where a longer video starts out. */
const FIRST_SECONDS = 10;

export const firstPart = (length: number): Trim => ({ start: 0, end: length > FIRST_SECONDS ? FIRST_SECONDS : null });

/** A little over the limit is fine: handles are hard to place exactly. */
export function isTooLong(trim: Trim, length: number): boolean {
  const { start, end } = keptPart(trim, length);
  return end - start > LONGEST_SECONDS + 0.05;
}

/** "holiday.mov" → "holiday.gif" */
export const gifName = (original: string) => `${original.replace(/(?<=.)\.[^.]*$/, "")}.gif`;
