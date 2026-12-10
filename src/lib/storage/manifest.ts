export type SourceKind = "screen" | "camera";

/** One recorded video file inside a recording's folder. */
export interface RecordedSource {
  kind: SourceKind;
  fileName: string;
  mimeType: string;
  /** How long after the recording began this source's recorder started. */
  startOffsetMs: number;
}

export interface RecordingManifest {
  version: 1;
  id: string;
  createdAt: string;
  /** Given by the person; without one the date is shown. */
  name?: string;
  /** "recording" also covers one cut off by a crash. */
  status: "recording" | "complete";
  sources: RecordedSource[];
  /** Known once recording ends normally. */
  durationMs?: number;
}

export const RECORDINGS_DIR = "recordings";
export const MANIFEST_FILE = "manifest.json";
export const EXPORT_FILE = "recording.mp4";

/** Held for as long as a tab is recording or reviewing, so another tab never treats it as left behind. */
export const recordingLockName = (id: string) => `screenfern-recording-${id}`;

function isRecordedSource(value: unknown): value is RecordedSource {
  const s = value as RecordedSource | null;
  return (
    typeof s === "object" &&
    s !== null &&
    (s.kind === "screen" || s.kind === "camera") &&
    typeof s.fileName === "string" &&
    typeof s.mimeType === "string" &&
    Number.isFinite(s.startOffsetMs)
  );
}

/** Returns null for anything unreadable; a damaged manifest must never break the recovery list. */
export function parseManifest(text: string): RecordingManifest | null {
  try {
    const m = JSON.parse(text) as RecordingManifest;
    const valid =
      m?.version === 1 &&
      typeof m.id === "string" &&
      typeof m.createdAt === "string" &&
      (m.name === undefined || typeof m.name === "string") &&
      (m.status === "recording" || m.status === "complete") &&
      Array.isArray(m.sources) &&
      m.sources.every(isRecordedSource) &&
      (m.durationMs === undefined || Number.isFinite(m.durationMs));
    return valid ? m : null;
  } catch {
    return null;
  }
}
