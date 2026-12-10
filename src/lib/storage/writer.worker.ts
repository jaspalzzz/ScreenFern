/// <reference lib="webworker" />
import type { WriterRequest, WriterResponse } from "./writer-protocol";

declare const self: DedicatedWorkerGlobalScope;

// Every write is flushed to disk before it is acknowledged. That is what makes a
// recording survive a crash, and what makes the on-screen "saved" figure true.
const handles = new Map<string, FileSystemSyncAccessHandle>();

async function open(path: string[]): Promise<FileSystemSyncAccessHandle> {
  const key = path.join("/");
  const existing = handles.get(key);
  if (existing) return existing;
  let dir = await navigator.storage.getDirectory();
  for (const part of path.slice(0, -1)) dir = await dir.getDirectoryHandle(part, { create: true });
  const file = await dir.getFileHandle(path.at(-1)!, { create: true });
  const handle = await file.createSyncAccessHandle();
  handles.set(key, handle);
  return handle;
}

function writeAll(handle: FileSystemSyncAccessHandle, data: Uint8Array, at: number) {
  let written = 0;
  while (written < data.byteLength) {
    const n = handle.write(data.subarray(written), { at: at + written });
    if (n <= 0) throw new DOMException("Storage is full", "QuotaExceededError");
    written += n;
  }
}

async function run(request: WriterRequest): Promise<number> {
  if (request.type === "close") {
    for (const handle of handles.values()) handle.close();
    handles.clear();
    return 0;
  }
  const handle = await open(request.path);
  const data = new Uint8Array(request.data);
  const start = request.type === "append" ? handle.getSize() : 0;
  try {
    writeAll(handle, data, start);
    if (request.type === "replace") handle.truncate(data.byteLength);
    handle.flush();
  } catch (error) {
    // Drop a half-written piece so the file still ends on a complete one.
    if (request.type === "append") handle.truncate(start);
    throw error;
  }
  return handle.getSize();
}

// Opening a file is asynchronous, so requests are queued to keep pieces in order.
let queue: Promise<void> = Promise.resolve();

self.onmessage = (event: MessageEvent<WriterRequest>) => {
  const request = event.data;
  queue = queue.then(async () => {
    let response: WriterResponse;
    try {
      response = { id: request.id, ok: true, size: await run(request) };
    } catch (error) {
      const e = error instanceof Error ? error : new Error(String(error));
      response = { id: request.id, ok: false, errorName: e.name, message: e.message };
    }
    self.postMessage(response);
  });
};
