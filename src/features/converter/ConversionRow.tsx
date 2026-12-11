"use client";

import { useEffect, useRef, useState } from "react";
import { NO_TRIM } from "@/lib/export/trim";
import { FILE_PROBLEM_TEXT, useFileExport } from "@/features/files/useFileExport";
import { ExportProgress } from "@/features/recorder/ExportProgress";
import { formatBytes } from "@/features/recorder/format";
import type { ExportChoice } from "@/features/recorder/useExport";
import { mp4Name } from "./webm";

const WHOLE: ExportChoice = { look: null, trim: NO_TRIM };

interface ConversionRowProps {
  id: number;
  file: File;
  /** Its turn has come, or has been. */
  go: boolean;
  downloadNow: boolean;
  onFinished: (id: number) => void;
  onRemove: () => void;
}

/** One video: waiting its turn, being made, or ready to download. */
export function ConversionRow({ id, file, go, downloadNow, onFinished, onRemove }: ConversionRowProps) {
  const mp4 = useFileExport(file, go ? WHOLE : null);
  const link = useRef<HTMLAnchorElement>(null);
  const [downloaded, setDownloaded] = useState(false);

  const url = mp4.state === "ready" ? mp4.url : null;
  const pressed = useRef(false);
  useEffect(() => {
    if (!url || !downloadNow || pressed.current) return;
    pressed.current = true;
    link.current?.click();
  }, [downloadNow, url]);

  const over = mp4.state === "ready" || mp4.state === "failed";
  useEffect(() => {
    if (over) onFinished(id);
  }, [id, onFinished, over]);

  return (
    <li className="grid gap-x-6 gap-y-2 border-t-2 border-white py-4 last:pb-0 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-center">
      <div className="min-w-0">
        <p className="truncate font-bold" title={file.name}>{file.name}</p>
        <p className="flex flex-wrap items-center gap-x-4 text-sm">
          {formatBytes(file.size)}
          <button type="button" aria-label={`Remove ${file.name}`} className="min-h-11 font-semibold underline underline-offset-4" onClick={onRemove}>
            Remove
          </button>
        </p>
      </div>
      <div>
        {mp4.state === "waiting" && <p>Waiting its turn</p>}
        {mp4.state === "working" && <ExportProgress noun="MP4" fraction={mp4.fraction} onCancel={undefined} />}
        {mp4.state === "ready" && (
          <>
            <a ref={link} className="button-solid block bg-white text-ink" href={mp4.url} download={mp4Name(file.name)} onClick={() => setDownloaded(true)}>
              {downloaded ? "Download again" : "Download MP4"} ({formatBytes(mp4.file.size)})
            </a>
            <p role="status" className="mt-2 text-sm empty:hidden">
              {downloaded && "Your download should have started."}
            </p>
          </>
        )}
        {mp4.state === "failed" && <p role="alert" className="leading-normal">{FILE_PROBLEM_TEXT[mp4.problem]}</p>}
      </div>
    </li>
  );
}
