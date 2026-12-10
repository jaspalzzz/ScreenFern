/// <reference lib="webworker" />
import { supportsAac } from "../capture/support";
import type { CameraOverlay } from "./mp4";
import type { Trim } from "./trim";

declare const self: DedicatedWorkerGlobalScope;

export interface ExportRequest {
  screen: Blob;
  camera?: CameraOverlay;
  trim?: Trim;
  destination: FileSystemFileHandle;
}

export type ExportMessage = { type: "progress"; fraction: number } | { type: "done" } | { type: "error"; name: string; message: string };

/**
 * Firefox cannot make AAC sound itself, so a version with a bundled encoder (about 1 MB) is loaded there, and only there.
 * Only one is ever loaded: importing the encoder separately made the bundler load Mediabunny twice.
 */
async function loadExporter() {
  return (await supportsAac()) ? import("./mp4") : import("./mp4-bundled-aac");
}

const post = (message: ExportMessage) => self.postMessage(message);

self.onmessage = async (event: MessageEvent<ExportRequest>) => {
  try {
    const { exportMp4 } = await loadExporter();
    await exportMp4({ ...event.data, onProgress: (fraction) => post({ type: "progress", fraction }) });
    post({ type: "done" });
  } catch (error) {
    const e = error instanceof Error ? error : new Error(String(error));
    post({ type: "error", name: e.name, message: e.message });
  }
};
