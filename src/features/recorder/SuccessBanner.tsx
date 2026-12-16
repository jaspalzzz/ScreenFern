"use client";

import { useEffect, useRef } from "react";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { formatTime } from "./format";

/** Shown straight after a recording ends well. */
export function SuccessBanner({ manifest, detail, onRecordAgain }: { manifest: RecordingManifest; detail: string | null; onRecordAgain: () => void }) {
  const banner = useRef<HTMLDivElement>(null);
  // People often stop from another tab, so the tab itself says so too.
  useEffect(() => {
    banner.current?.focus({ preventScroll: true });
    const before = document.title;
    document.title = "✓ Recording saved · ScreenFern";
    return () => {
      document.title = before;
    };
  }, []);

  return (
    <div ref={banner} tabIndex={-1} className="outline-none rise-in on-fern stage-panel mb-5 flex items-center gap-4 max-sm:flex-wrap px-5 py-3 text-white">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-10 shrink-0" fill="none" stroke="currentColor" strokeWidth="3">
        <path className="draw-in" pathLength="1" d="M4 13l5 5L20 6" />
      </svg>
      <p className="min-w-0 flex-1 leading-snug max-sm:basis-[60%]">
        <strong className="block text-xl">
          Recording saved{manifest.durationMs !== undefined && ` · ${formatTime(manifest.durationMs / 1000)}`}
        </strong>
        {detail && `${detail} `}It&apos;s in your list of recordings. Download the MP4 to keep it as a file.
      </p>
      <button type="button" className="button-line ml-auto shrink-0 py-2 max-sm:w-full" onClick={onRecordAgain}>
        Record again
      </button>
    </div>
  );
}
