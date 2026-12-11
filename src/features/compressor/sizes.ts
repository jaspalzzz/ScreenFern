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

/** The sizes worth offering for a video this big: only ones that would make it smaller. */
export function presetsFor(bytes: number): Preset[] {
  const fixed = [
    { label: `Email (${EMAIL_MB} MB)`, mb: String(EMAIL_MB) },
    { label: `${CHAT_MB} MB`, mb: String(CHAT_MB) },
  ].filter(({ mb }) => Number(mb) * MB < bytes);
  const all = [...fixed, { label: "Half", mb: inMb(bytes / 2) }, { label: "Quarter", mb: inMb(bytes / 4) }];
  return all.filter(({ mb }, i) => all.findIndex((other) => other.mb === mb) === i).slice(0, 3);
}

/** "holiday.mov" → "holiday-small.mp4" */
export const compressedName = (original: string) => `${original.replace(/(?<=.)\.[^.]*$/, "")}-small.mp4`;
