"use client";

import { useEffect, useState } from "react";
import type { CameraLook } from "@/lib/export/camera-look";
import type { Trim } from "@/lib/export/trim";
import { runExport } from "@/lib/export/run-export";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { exportFile, readSource } from "@/lib/storage/recordings";

export type Mp4Export =
  | { state: "waiting" }
  | { state: "working"; fraction: number }
  | { state: "ready"; file: File; url: string }
  | { state: "failed"; noSpace: boolean };

/** What the MP4 should be. A new object means a new MP4. */
export interface ExportChoice {
  /** Null leaves the camera out. */
  look: CameraLook | null;
  trim: Trim;
}

/** Makes the MP4 whenever a choice is given, and starts over if it changes. */
export function useMp4Export(manifest: RecordingManifest, choice: ExportChoice | null): Mp4Export {
  const [latest, setLatest] = useState<{ choice: ExportChoice | null; result: Mp4Export }>({ choice: null, result: { state: "waiting" } });

  useEffect(() => {
    if (!choice) return;
    const abort = new AbortController();
    let url: string | null = null;
    const setResult = (result: Mp4Export) => setLatest({ choice, result });

    async function make({ look, trim }: ExportChoice) {
      const screen = manifest.sources.find((s) => s.kind === "screen");
      const camera = look === null ? undefined : manifest.sources.find((s) => s.kind === "camera");
      if (!screen) throw new Error("The recording has no screen video");
      const destination = await exportFile(manifest.id);
      await runExport(
        {
          screen: await readSource(manifest.id, screen.fileName),
          camera: camera && look ? {
            file: await readSource(manifest.id, camera.fileName),
            delaySeconds: (camera.startOffsetMs - screen.startOffsetMs) / 1000,
            look,
          } : undefined,
          trim,
          destination,
        },
        { signal: abort.signal, onProgress: (fraction) => setResult({ state: "working", fraction }) },
      );
      const file = await destination.getFile();
      if (abort.signal.aborted) return;
      url = URL.createObjectURL(file);
      setResult({ state: "ready", file, url });
    }

    setResult({ state: "working", fraction: 0 });
    make(choice).catch((error: unknown) => {
      if (abort.signal.aborted) return;
      console.error("Making the MP4 failed", error);
      setResult({ state: "failed", noSpace: error instanceof Error && error.name === "QuotaExceededError" });
    });
    return () => {
      abort.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [manifest, choice]);

  if (!choice) return { state: "waiting" };
  // Right after the choice changes, the result still belongs to the one before, and its file is gone.
  return latest.choice === choice ? latest.result : { state: "working", fraction: 0 };
}
