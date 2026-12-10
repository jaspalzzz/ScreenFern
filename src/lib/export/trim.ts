/** The part of a recording to keep, in seconds. The recording itself is never cut, so this can always be changed. */
export interface Trim {
  start: number;
  /** Null means to the very end. */
  end: number | null;
}

export const NO_TRIM: Trim = { start: 0, end: null };

/** The shortest part that can be kept. */
const MIN_KEPT_SECONDS = 0.5;
/** This close to either end counts as the end itself. */
const SNAP_SECONDS = 0.05;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

export const isTrimmed = (trim: Trim) => trim.start > 0 || trim.end !== null;

/** The exact part kept of a recording this long. */
export function keptPart(trim: Trim, length: number): { start: number; end: number } {
  const end = clamp(trim.end ?? length, Math.min(MIN_KEPT_SECONDS, length), length);
  return { start: clamp(trim.start, 0, end - MIN_KEPT_SECONDS), end };
}

export function withStart(trim: Trim, start: number, length: number): Trim {
  const { end } = keptPart(trim, length);
  const at = clamp(start, 0, end - MIN_KEPT_SECONDS);
  return { ...trim, start: at < SNAP_SECONDS ? 0 : at };
}

export function withEnd(trim: Trim, end: number, length: number): Trim {
  const { start } = keptPart(trim, length);
  const at = clamp(end, start + MIN_KEPT_SECONDS, length);
  return { ...trim, end: at > length - SNAP_SECONDS ? null : at };
}

/** Reads a trim saved on an earlier visit, or null when it is not usable. */
export function readTrim(value: unknown): Trim | null {
  if (typeof value !== "object" || value === null) return null;
  const { start, end } = value as Partial<Trim>;
  const valid = Number.isFinite(start) && start! >= 0 && (end === null || (Number.isFinite(end) && end! > start!));
  return valid ? { start: start!, end: end! } : null;
}
