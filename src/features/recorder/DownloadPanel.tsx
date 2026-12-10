"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CameraLook } from "@/lib/export/camera-look";
import { isTrimmed, type Trim } from "@/lib/export/trim";
import type { RecordedSource, RecordingManifest } from "@/lib/storage/manifest";
import { fileNameFor, formatBytes } from "./format";
import { useMp4Export, type ExportChoice } from "./useMp4Export";
import { UNREADABLE, useSourceUrl } from "./useSourceUrl";

const START_DELAY_MS = 100;

interface DownloadPanelProps {
  manifest: RecordingManifest;
  /** Kept apart from the manifest, because a new name must not mean a new MP4. */
  name: string | undefined;
  /** Begin at once, as if Download had been pressed. */
  startNow: boolean;
  look: CameraLook;
  trim: Trim;
  /** Told whenever an MP4 that the person asked for starts or stops being made. */
  onBusy: (busy: boolean) => void;
}

/** One button: makes the MP4 if it has to, then downloads it. */
export function DownloadPanel({ manifest, name, startNow, look, trim, onBusy }: DownloadPanelProps) {
  const named = { name, createdAt: manifest.createdAt };
  const withCamera = look.visible && manifest.sources.some((s) => s.kind === "camera");
  const shownLook = withCamera ? look : null;
  const wish = useMemo<ExportChoice>(() => ({ look: shownLook, trim }), [shownLook, trim]);
  /** What the person pressed Download for. Changing anything after that asks for a new MP4. */
  const [chosen, setChosen] = useState<ExportChoice | null>(null);
  // Whole H.264 recordings are copied into an MP4 in moments, so those are ready before they ask.
  const quick = !withCamera && !isTrimmed(trim) && manifest.sources.some((s) => s.kind === "screen" && s.mimeType.includes("avc1"));
  const mp4 = useMp4Export(manifest, quick || chosen === wish ? wish : null);

  const link = useRef<HTMLAnchorElement>(null);
  const wanted = useRef(startNow);
  const starting = useRef(startNow);
  const [downloaded, setDownloaded] = useState<string | null>(null);
  const url = mp4.state === "ready" ? mp4.url : null;

  useEffect(() => {
    if (!url || !wanted.current) return;
    wanted.current = false;
    link.current?.click();
    if (document.activeElement === document.body) link.current?.focus();
  }, [url]);

  useEffect(() => {
    if (!starting.current) return;
    // The saved trim is only read after the first render, so let it arrive.
    const timer = setTimeout(() => {
      starting.current = false;
      setChosen(wish);
    }, START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [wish]);

  const busy = !quick && mp4.state === "working";
  useEffect(() => {
    onBusy(busy);
    return () => onBusy(false);
  }, [busy, onBusy]);

  const cancel = () => {
    wanted.current = false;
    setChosen(null);
  };
  const ask = () => {
    wanted.current = true;
    setChosen(wish);
  };

  return (
    <section aria-label="Download" className="on-fern flex flex-col gap-3 bg-fern px-6 py-5 text-white">
      {mp4.state === "waiting" && (
        <button type="button" className="button-solid bg-white text-ink" onClick={ask}>
          {isTrimmed(trim) ? "Download trimmed MP4" : "Download MP4"}
        </button>
      )}
      {mp4.state === "working" && <Progress fraction={mp4.fraction} onCancel={quick ? undefined : cancel} />}
      {mp4.state === "ready" && (
        <a ref={link} className="button-solid bg-white text-ink" href={mp4.url} download={fileNameFor(named, "mp4")} onClick={() => setDownloaded(mp4.url)}>
          {downloaded === url ? "Download again" : isTrimmed(trim) ? "Download trimmed MP4" : "Download MP4"} ({formatBytes(mp4.file.size)})
        </a>
      )}
      <p role="status" className="text-sm leading-normal empty:hidden">
        {url && downloaded === url && "Your download should have started. Look in your Downloads folder."}
      </p>
      {mp4.state === "failed" && (
        <div role="alert">
          <p className="mb-3 leading-normal">
            {mp4.noSpace
              ? "There isn't enough space to make an MP4. Free some up and reload, or download the original files."
              : "Your browser couldn't make an MP4. You can download the original files instead."}
          </p>
          {isTrimmed(trim) && <p className="mb-3 leading-normal font-semibold">These originals still include the parts you cut.</p>}
          {manifest.sources.map((source) => (
            <OriginalLink key={source.fileName} named={named} manifest={manifest} source={source} untrimmed={isTrimmed(trim)} />
          ))}
        </div>
      )}
    </section>
  );
}

function Progress({ fraction, onCancel }: { fraction: number; onCancel: (() => void) | undefined }) {
  const percent = Math.round(fraction * 100);
  return (
    <div>
      <p className="mb-2 flex justify-between font-semibold">
        <span>Making your MP4</span>
        <span className="tabular-nums">{percent}%</span>
      </p>
      <div role="progressbar" aria-label="Making your MP4" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-5 bg-white/25">
        <div className="h-full bg-white transition-[width] duration-300" style={{ width: `${percent}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-sm">
        <p>You can use other tabs while this finishes.</p>
        {onCancel && (
          <button type="button" className="min-h-11 font-semibold underline underline-offset-4" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

function OriginalLink({ named, manifest, source, untrimmed }: { named: Pick<RecordingManifest, "name" | "createdAt">; manifest: RecordingManifest; source: RecordedSource; untrimmed: boolean }) {
  const url = useSourceUrl(manifest.id, source.fileName);
  if (!url) return null;
  if (url === UNREADABLE) return <p>The {source.kind === "camera" ? "camera" : "original"} video couldn&apos;t be read.</p>;
  const extension = source.fileName.split(".").pop() ?? "webm";
  const name = [untrimmed && "untrimmed", source.kind === "camera" && "camera", extension].filter(Boolean).join(".");
  return (
    <a className="button-solid mt-2 block bg-white text-ink" href={url} download={fileNameFor(named, name)}>
      Download {untrimmed && "untrimmed "}{manifest.sources.length > 1 && (source.kind === "camera" ? "camera " : "screen ")}video
    </a>
  );
}
