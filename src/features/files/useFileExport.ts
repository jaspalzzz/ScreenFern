"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { makeScratchFile, type ScratchFile } from "@/lib/storage/scratch";
import { useExport, type ExportChoice, type ExportProblem, type ExportState, type PrepareExport } from "@/features/recorder/useExport";

export const FILE_PROBLEM_TEXT: Record<ExportProblem, string> = {
  "no-space": "There isn't enough space to make it. Free some up, then choose the video again. Private windows have much less room than normal ones.",
  "file-gone": "The video can't be read any more. It may have been moved or changed. Choose it again.",
  "too-big": "Your browser couldn't make it that small. Choose a bigger size or a shorter part.",
  other: "Your browser couldn't convert this video. Your original is unchanged.",
};

/** Makes a new file from one on the person's device whenever a choice is given. */
export function useFileExport(file: File, choice: ExportChoice | null): ExportState {
  const extension = choice?.gif ? "gif" : "mp4";
  const scratch = useRef<Promise<ScratchFile> | null>(null);
  useEffect(
    () => () => {
      scratch.current?.then(({ release }) => release()).catch(() => {});
      scratch.current = null;
    },
    [],
  );
  const prepare = useCallback<PrepareExport>(
    async ({ trim, gif, targetBytes }) => {
      scratch.current ??= makeScratchFile(extension);
      // Tried again next time if it fails.
      scratch.current.catch(() => {
        scratch.current = null;
      });
      const { handle } = await scratch.current;
      return { screen: file, trim, gif, targetBytes, keepQuality: true, destination: handle };
    },
    [extension, file],
  );
  return useExport(prepare, choice);
}

/** Makes a file when asked to, and downloads it when it's ready. A new `wish` asks again. */
export function useDownload(file: File, wish: ExportChoice, onBusy: (busy: boolean) => void) {
  const [chosen, setChosen] = useState<ExportChoice | null>(null);
  const made = useFileExport(file, chosen === wish ? wish : null);

  const link = useRef<HTMLAnchorElement>(null);
  const wanted = useRef(false);
  const url = made.state === "ready" ? made.url : null;
  useEffect(() => {
    if (!url || !wanted.current) return;
    wanted.current = false;
    link.current?.click();
    if (document.activeElement === document.body) link.current?.focus();
  }, [url]);

  const busy = made.state === "working";
  useEffect(() => {
    onBusy(busy);
    return () => onBusy(false);
  }, [busy, onBusy]);

  const ask = () => {
    wanted.current = true;
    setChosen(wish);
  };
  const cancel = () => {
    wanted.current = false;
    setChosen(null);
  };
  return { made, link, ask, cancel };
}
