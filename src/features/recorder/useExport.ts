"use client";

import { useEffect, useState } from "react";
import type { CameraLook } from "@/lib/export/camera-look";
import type { ExportRequest } from "@/lib/export/export.worker";
import type { GifOptions } from "@/lib/export/gif/gif";
import type { Trim } from "@/lib/export/trim";
import { runExport } from "@/lib/export/run-export";

export type ExportProblem = "no-space" | "file-gone" | "too-big" | "other";

export type ExportState =
  | { state: "waiting" }
  | { state: "working"; fraction: number }
  | { state: "ready"; file: File; url: string }
  | { state: "failed"; problem: ExportProblem };

/** What to make. A new object means making it again. */
export interface ExportChoice {
  /** Null leaves the camera out. */
  look: CameraLook | null;
  trim: Trim;
  /** Makes a GIF instead of an MP4. */
  gif?: GifOptions;
  /** Makes the MP4 no bigger than this. */
  targetBytes?: number;
}

/** Gathers what is needed to make it. Must stay the same between renders: a new one means making it again. */
export type PrepareExport = (choice: ExportChoice) => Promise<ExportRequest>;

function problemWith(error: unknown): ExportProblem {
  const name = error instanceof Error ? error.name : "";
  if (name === "QuotaExceededError") return "no-space";
  if (name === "TooBigError") return "too-big";
  return name === "NotReadableError" || name === "NotFoundError" ? "file-gone" : "other";
}

/** Makes the file whenever a choice is given, and starts over if it changes. */
export function useExport(prepare: PrepareExport, choice: ExportChoice | null): ExportState {
  const [latest, setLatest] = useState<{ choice: ExportChoice | null; result: ExportState }>({ choice: null, result: { state: "waiting" } });

  useEffect(() => {
    if (!choice) return;
    const abort = new AbortController();
    let url: string | null = null;
    const setResult = (result: ExportState) => setLatest({ choice, result });

    async function make(wanted: ExportChoice) {
      const request = await prepare(wanted);
      if (abort.signal.aborted) return;
      await runExport(request, { signal: abort.signal, onProgress: (fraction) => setResult({ state: "working", fraction }) });
      const file = await request.destination.getFile();
      if (abort.signal.aborted) return;
      url = URL.createObjectURL(file);
      setResult({ state: "ready", file, url });
    }

    setResult({ state: "working", fraction: 0 });
    make(choice).catch((error: unknown) => {
      if (abort.signal.aborted) return;
      console.error("Making the file failed", error);
      setResult({ state: "failed", problem: problemWith(error) });
    });
    return () => {
      abort.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [prepare, choice]);

  if (!choice) return { state: "waiting" };
  // Right after the choice changes, the result still belongs to the one before, and its file is gone.
  return latest.choice === choice ? latest.result : { state: "working", fraction: 0 };
}
