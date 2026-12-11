const SCRATCH_DIR = "scratch";

const lockName = (fileName: string) => `screenfern-scratch-${fileName}`;

async function scratchDir(): Promise<FileSystemDirectoryHandle> {
  return (await navigator.storage.getDirectory()).getDirectoryHandle(SCRATCH_DIR, { create: true });
}

export interface ScratchFile {
  handle: FileSystemFileHandle;
  /** Lets it be cleared away later. Not at once, because it may still be downloading. */
  release: () => void;
}

/** A file to make something in. It is cleared away once released, or once this tab is gone. */
export async function makeScratchFile(extension: string): Promise<ScratchFile> {
  await clearScratch();
  const name = `${crypto.randomUUID()}.${extension}`;
  // Held before the file exists, so that another tab can never take it for left over.
  const release = await new Promise<() => void>((resolve, reject) => {
    navigator.locks.request(lockName(name), () => new Promise<void>((letGo) => resolve(letGo))).catch(reject);
  });
  try {
    return { handle: await (await scratchDir()).getFileHandle(name, { create: true }), release };
  } catch (error) {
    release();
    throw error;
  }
}

/** Deletes what earlier visits left behind, leaving anything another tab is using or made less than `sparingMs` ago. */
export async function clearScratch(sparingMs = 0): Promise<void> {
  const dir = await scratchDir();
  const names: string[] = [];
  for await (const name of dir.keys()) names.push(name);
  // Asked after listing: anything listed by then was already held.
  const held = new Set((await navigator.locks.query()).held?.map((lock) => lock.name));
  for (const name of names) {
    if (held.has(lockName(name))) continue;
    if (sparingMs > 0) {
      const made = await madeAt(dir, name);
      if (made === null || Date.now() - made < sparingMs) continue;
    }
    await dir.removeEntry(name).catch((error: unknown) => console.warn(`Could not clear away ${name}`, error));
  }
}

/** When a file was last written, or null if it has just gone or is in use. */
async function madeAt(dir: FileSystemDirectoryHandle, name: string): Promise<number | null> {
  try {
    return (await (await dir.getFileHandle(name)).getFile()).lastModified;
  } catch {
    return null;
  }
}
