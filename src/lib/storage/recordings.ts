import { idsHeldHere } from "./lock";
import { EXPORT_FILE, MANIFEST_FILE, RECORDINGS_DIR, parseManifest, recordingLockName, type RecordingManifest } from "./manifest";

const DELETE_TRIES = 10;
const DELETE_RETRY_MS = 200;

async function recordingsDir(): Promise<FileSystemDirectoryHandle> {
  const root = await navigator.storage.getDirectory();
  return root.getDirectoryHandle(RECORDINGS_DIR, { create: true });
}

async function recordingDir(id: string): Promise<FileSystemDirectoryHandle> {
  return (await recordingsDir()).getDirectoryHandle(id);
}

async function readManifest(dir: FileSystemDirectoryHandle): Promise<RecordingManifest | null> {
  const file = await (await dir.getFileHandle(MANIFEST_FILE)).getFile();
  return parseManifest(await file.text());
}

export interface SavedRecording {
  id: string;
  /** Null when the recording is there but cannot be read. */
  manifest: RecordingManifest | null;
  /** Everything it takes up, including any MP4 made from it. */
  bytes: number;
}

/**
 * Every recording kept in this browser, newest first: crashed, or finished and not yet deleted.
 * Ignores any in use by another tab. Unreadable ones are listed, so that their space can be won back.
 */
export async function findSaved(): Promise<SavedRecording[]> {
  // Noted before asking for the locks: one let go of in between would otherwise look like another tab's.
  const heldHere = idsHeldHere();
  const held = new Set((await navigator.locks.query()).held?.map((lock) => lock.name));
  const found: SavedRecording[] = [];
  for await (const [id, entry] of (await recordingsDir()).entries()) {
    if (entry.kind !== "directory" || (held.has(recordingLockName(id)) && !heldHere.has(id))) continue;
    try {
      const saved = await readSaved(id, entry as FileSystemDirectoryHandle);
      if (saved) found.push(saved);
    } catch (error) {
      console.warn(`Could not read recording ${id}`, error);
      found.push({ id, manifest: null, bytes: 0 });
    }
  }
  const date = (r: SavedRecording) => r.manifest?.createdAt ?? "";
  return found.sort((a, b) => date(b).localeCompare(date(a)));
}

/** Null when no video was saved at all, as when a crash came before the first piece. */
async function readSaved(id: string, dir: FileSystemDirectoryHandle): Promise<SavedRecording | null> {
  const sizes = new Map<string, number>();
  for await (const [name, entry] of dir.entries()) {
    if (entry.kind === "file") sizes.set(name, (await (entry as FileSystemFileHandle).getFile()).size);
  }
  sizes.delete(MANIFEST_FILE);
  const bytes = [...sizes.values()].reduce((sum, size) => sum + size, 0);
  if (bytes === 0) return null;

  const manifest = await readManifest(dir);
  const sources = manifest?.sources.filter(({ fileName }) => sizes.get(fileName)) ?? [];
  if (!manifest || !sources.some((s) => s.kind === "screen")) return { id, manifest: null, bytes };
  return { id, manifest: { ...manifest, sources }, bytes };
}

export async function readSource(recordingId: string, fileName: string): Promise<File> {
  return (await (await recordingDir(recordingId)).getFileHandle(fileName)).getFile();
}

/** Where a recording's finished MP4 is written. It sits with the recording, so both are deleted together. */
export async function exportFile(recordingId: string): Promise<FileSystemFileHandle> {
  return (await recordingDir(recordingId)).getFileHandle(EXPORT_FILE, { create: true });
}

/** An empty name goes back to showing the date. */
export async function renameRecording(recordingId: string, name: string): Promise<void> {
  const dir = await recordingDir(recordingId);
  const manifest = await readManifest(dir);
  if (!manifest) throw new Error(`Recording ${recordingId} cannot be read`);
  // Nothing is replaced until close, so a crash here cannot damage the recording.
  const file = await (await dir.getFileHandle(MANIFEST_FILE)).createWritable();
  try {
    await file.write(JSON.stringify({ ...manifest, name: name || undefined }));
    await file.close();
  } catch (error) {
    // Left open, it could stop the recording from being deleted.
    await file.abort().catch(() => {});
    throw error;
  }
}

export async function deleteRecording(recordingId: string): Promise<void> {
  const dir = await recordingsDir();
  for (let tries = 1; ; tries++) {
    try {
      return await dir.removeEntry(recordingId, { recursive: true });
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotFoundError") return;
      // A worker that has just been stopped lets go of its files a moment later.
      if (tries === DELETE_TRIES) throw error;
      await new Promise((resolve) => setTimeout(resolve, DELETE_RETRY_MS));
    }
  }
}

/** Bytes this browser will still let the site save, or null if it will not say. */
export async function freeSpace(): Promise<number | null> {
  const { quota, usage } = await navigator.storage.estimate();
  return quota === undefined || usage === undefined ? null : Math.max(0, quota - usage);
}

/** Asks the browser not to clear saved recordings when the disk runs low. */
export async function keepSaved(): Promise<boolean> {
  return (await navigator.storage.persist?.()) ?? false;
}
