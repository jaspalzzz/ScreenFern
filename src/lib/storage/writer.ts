import type { WriterRequest, WriterResponse } from "./writer-protocol";

export class StorageWriteError extends Error {
  constructor(
    readonly causeName: string,
    message: string,
  ) {
    super(message);
    this.name = "StorageWriteError";
  }

  get isFull(): boolean {
    return this.causeName === "QuotaExceededError";
  }
}

type Body<T> = T extends WriterRequest ? Omit<T, "id"> : never;

/** Saves data to the browser's private storage from a worker. Each call resolves once it is on disk. */
export class StorageWriter {
  private readonly worker = new Worker(new URL("./writer.worker.ts", import.meta.url), { type: "module" });
  private readonly pending = new Map<number, { resolve: (size: number) => void; reject: (e: Error) => void }>();
  private nextId = 1;

  constructor() {
    this.worker.onmessage = (event: MessageEvent<WriterResponse>) => {
      const response = event.data;
      const call = this.pending.get(response.id);
      this.pending.delete(response.id);
      if (response.ok) call?.resolve(response.size);
      else call?.reject(new StorageWriteError(response.errorName, response.message));
    };
    this.worker.onerror = (event) => this.failAll(new StorageWriteError("WorkerError", event.message));
  }

  append(path: string[], data: ArrayBuffer): Promise<number> {
    return this.send({ type: "append", path, data }, [data]);
  }

  replace(path: string[], text: string): Promise<number> {
    const data = new TextEncoder().encode(text).buffer;
    return this.send({ type: "replace", path, data }, [data]);
  }

  async close(): Promise<void> {
    try {
      await this.send({ type: "close" });
    } finally {
      this.worker.terminate();
      this.failAll(new StorageWriteError("Closed", "The storage writer was closed"));
    }
  }

  private send(body: Body<WriterRequest>, transfer: Transferable[] = []): Promise<number> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ id, ...body }, transfer);
    });
  }

  private failAll(error: Error) {
    for (const call of this.pending.values()) call.reject(error);
    this.pending.clear();
  }
}
