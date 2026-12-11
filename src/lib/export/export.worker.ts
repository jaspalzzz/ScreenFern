/// <reference lib="webworker" />
import { supportsAac } from "../capture/support";
import type { CameraOverlay } from "./mp4";
import type { GifOptions } from "./gif/gif";
import type { Trim } from "./trim";

declare const self: DedicatedWorkerGlobalScope;

export interface ExportRequest {
  screen: Blob;
  camera?: CameraOverlay;
  trim?: Trim;
  keepQuality?: boolean;
  /** Makes a GIF of the screen video instead of an MP4. */
  gif?: GifOptions;
  /** Makes the MP4 no bigger than this. */
  targetBytes?: number;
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
    const onProgress = (fraction: number) => post({ type: "progress", fraction });
    const { gif, targetBytes, screen, trim, destination } = event.data;
    if (gif) {
      const { exportGif } = await import("./gif/gif");
      await exportGif({ video: screen, trim, options: gif, destination, onProgress });
    } else if (targetBytes !== undefined) {
      const { compressMp4 } = await loadExporter();
      await compressMp4({ video: screen, trim, targetBytes, destination, onProgress });
    } else {
      const { exportMp4 } = await loadExporter();
      await exportMp4({ ...event.data, onProgress });
    }
    post({ type: "done" });
  } catch (error) {
    const e = error instanceof Error ? error : new Error(String(error));
    post({ type: "error", name: e.name, message: e.message });
  }
};
