import type { RecordingManifest } from "@/lib/storage/manifest";

/** 64 → "01:04"; from an hour on, "1:01:04". */
export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const pad = (n: number) => String(n).padStart(2, "0");
  const hours = Math.floor(s / 3600);
  const rest = `${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  return hours > 0 ? `${hours}:${rest}` : rest;
}

/** 4.25 → "00:04.2": to the tenth of a second, for trimming. */
export function formatExact(totalSeconds: number): string {
  const tenths = Math.floor(Math.max(0, totalSeconds) * 10 + 1e-6);
  return `${formatTime(tenths / 10)}.${tenths % 10}`;
}

/** Reads a time typed as "1:04.5", "64.5" or "1:01:04". Null when it is not one. */
export function parseTime(text: string): number | null {
  const typed = text.trim().replace(",", ".");
  if (!/^(\d+:){0,2}\d+(\.\d*)?$/.test(typed)) return null;
  return typed.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`;
  if (bytes >= 1e6) return `${bytes >= 1e8 ? Math.round(bytes / 1e6) : Math.round(bytes / 1e5) / 10} MB`;
  return `${Math.ceil(bytes / 1e3)} KB`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleString("en-US", { month: "short", day: "numeric", year: thisYear ? undefined : "numeric", hour: "numeric", minute: "2-digit" });
}

/** What a recording is called on the page. */
export const nameOf = ({ name, createdAt }: Pick<RecordingManifest, "name" | "createdAt">) => name ?? formatDate(createdAt);

/** A file name that is safe on every system: the recording's own name, or its date so that files sort in order. */
export function fileNameFor({ name, createdAt }: Pick<RecordingManifest, "name" | "createdAt">, extension: string): string {
  const safe = name?.replace(/[\\/:*?"<>|\x00-\x1f]/g, "-").replace(/^[.\s]+|[.\s]+$/g, "");
  if (safe) return `${safe}.${extension}`;
  const d = new Date(createdAt);
  const pad = (n: number) => String(n).padStart(2, "0");
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  return `ScreenFern ${date} ${pad(d.getHours())}.${pad(d.getMinutes())}.${extension}`;
}
