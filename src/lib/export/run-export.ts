import type { ExportMessage, ExportRequest } from "./export.worker";

export interface RunExportOptions {
  onProgress?: (fraction: number) => void;
  signal?: AbortSignal;
}

/** Runs an export off the main thread, so it keeps going while the tab is hidden and the page stays responsive. */
export function runExport(request: ExportRequest, { onProgress, signal }: RunExportOptions = {}): Promise<void> {
  const worker = new Worker(new URL("./export.worker.ts", import.meta.url), { type: "module" });
  return new Promise<void>((resolve, reject) => {
    const abort = () => reject(new DOMException("The export was cancelled", "AbortError"));
    if (signal?.aborted) return abort();
    signal?.addEventListener("abort", abort, { once: true });
    worker.onmessage = ({ data }: MessageEvent<ExportMessage>) => {
      if (data.type === "progress") onProgress?.(data.fraction);
      else if (data.type === "done") resolve();
      else reject(Object.assign(new Error(data.message), { name: data.name }));
    };
    worker.onerror = (event) => reject(new Error(event.message || "The export stopped unexpectedly"));
    worker.postMessage(request);
  }).finally(() => worker.terminate());
}
