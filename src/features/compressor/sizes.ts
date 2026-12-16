export const MB = 1_000_000;

/** Most email stops at 25 MB, and a file grows by about a third inside one. */
export const EMAIL_MB = 18;
const CHAT_MB = 10;

/** 4.26 → "4.3", 18.2 → "18": exact enough to choose by. Rounds down, so that a size is never understated. */
export const inMb = (bytes: number) => String(bytes < 10 * MB ? Math.max(0.1, Math.floor((10 * bytes) / MB) / 10) : Math.floor(bytes / MB));

/** Reads a size in MB as bytes, or null when it isn't one. */
export function parseMb(text: string): number | null {
  const typed = text.trim().replace(",", ".").replace(/\s*mb$/i, "");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(typed)) return null;
  const bytes = Number(typed) * MB;
  return bytes > 0 ? bytes : null;
}

export interface Preset {
  label: string;
  mb: string;
}

/** Rounds up to a tenth of a MB, so that an offered size is never below what was asked for. */
const roundedUpMb = (bytes: number) => String(Math.ceil((10 * bytes) / MB) / 10);

/**
 * The sizes worth offering for a video this big: only ones that would make it smaller and that it can reach.
 * `smallest` is the least the video can shrink to (0 while its length isn't known).
 */
export function presetsFor(bytes: number, smallest = 0): Preset[] {
  const reachable = ({ mb }: Preset) => Number(mb) * MB < bytes && Number(mb) * MB >= smallest;
  const all = [
    { label: `Email (${EMAIL_MB} MB)`, mb: String(EMAIL_MB) },
    { label: `${CHAT_MB} MB`, mb: String(CHAT_MB) },
    { label: "Half", mb: inMb(bytes / 2) },
    { label: "Quarter", mb: inMb(bytes / 4) },
  ].filter(reachable);
  const offered = all.filter(({ mb }, i) => all.findIndex((other) => other.mb === mb) === i).slice(0, 3);
  if (offered.length > 0 || smallest === 0) return offered;
  const least = { label: "Smallest", mb: roundedUpMb(smallest) };
  return reachable(least) ? [least] : [];
}

/** "holiday.mov" → "holiday-small.mp4" */
export const compressedName = (original: string) => `${original.replace(/(?<=.)\.[^.]*$/, "")}-small.mp4`;
