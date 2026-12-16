"use client";

import type { ReactNode } from "react";
import { ExportProgress } from "@/features/recorder/ExportProgress";
import { formatBytes } from "@/features/recorder/format";
import type { ExportChoice } from "@/features/recorder/useExport";
import { useKeepFocus } from "@/features/site/useKeepFocus";
import { FILE_PROBLEM_TEXT, useDownload } from "./useFileExport";

interface DownloadBoxProps {
  file: File;
  /** What to make. A new one asks for a new file. */
  wish: ExportChoice;
  fileName: string;
  /** What is being made, as in "Making your MP4". */
  noun: "MP4" | "GIF";
  button: string;
  /** Says why it cannot be made yet. */
  notYet: string | null;
  /** For pointing at that from elsewhere. */
  notYetId?: string;
  onBusy: (busy: boolean) => void;
  /** Shown with the finished file. */
  finished?: (file: File, url: string) => ReactNode;
}

/** One button: makes the file, then downloads it. */
export function DownloadBox({ file, wish, fileName, noun, button, notYet, notYetId, onBusy, finished }: DownloadBoxProps) {
  const { made, link, ask, cancel } = useDownload(file, wish, onBusy);
  const { box, keep } = useKeepFocus(made.state);
  const press = (act: () => void) => () => {
    keep();
    act();
  };
  return (
    <section ref={box} tabIndex={-1} aria-label="Download" className="outline-none on-fern stage-panel flex flex-col gap-3 px-5 py-5 text-white">
      {made.state === "working" ? (
        <ExportProgress noun={noun} fraction={made.fraction} onCancel={press(cancel)} />
      ) : made.state === "ready" ? (
        <>
          {finished?.(made.file, made.url)}
          <a ref={link} className="button-solid bg-white text-ink" href={made.url} download={fileName}>
            Download again ({formatBytes(made.file.size)})
          </a>
          <p role="status" className="text-sm leading-normal">
            Your download should have started. Look in your Downloads folder.
          </p>
        </>
      ) : made.state === "failed" ? (
        <>
          <p role="alert" className="leading-normal">{FILE_PROBLEM_TEXT[made.problem]}</p>
          <button type="button" className="button-solid bg-white text-ink" onClick={press(cancel)}>
            OK
          </button>
        </>
      ) : (
        <>
          {/* So that Enter presses it, on pages that put it in a form. */}
          <button type="submit" className="button-solid bg-white text-ink disabled:opacity-60" disabled={notYet !== null} onClick={press(ask)}>
            {button}
          </button>
          <p id={notYetId} role="status" className="text-sm leading-normal empty:hidden">
            {notYet}
          </p>
        </>
      )}
    </section>
  );
}
