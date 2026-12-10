"use client";

import { useEffect, useRef, useState } from "react";
import type { CameraLook } from "@/lib/export/camera-look";
import type { RecordedSource, RecordingManifest } from "@/lib/storage/manifest";
import { fileNameFor, formatBytes } from "./format";
import { useMp4Export } from "./useMp4Export";
import { UNREADABLE, useSourceUrl } from "./useSourceUrl";

/** One button: makes the MP4 if it has to, then downloads it. */
interface DownloadPanelProps {
  manifest: RecordingManifest;
  look: CameraLook;
  /** Told whenever an MP4 starts or stops being made with the camera in it. */
  onBusy: (busy: boolean) => void;
}

export function DownloadPanel({ manifest, look, onBusy }: DownloadPanelProps) {
  const withCamera = look.visible && manifest.sources.some((s) => s.kind === "camera");
  /** The look the person pressed Download for. Changing anything after that asks for a new MP4. */
  const [chosen, setChosen] = useState<CameraLook | null>(null);
  // H.264 is copied into an MP4 in moments, so without a camera it is ready before they ask. Other formats are slow.
  const quick = !withCamera && manifest.sources.some((s) => s.kind === "screen" && s.mimeType.includes("avc1"));
  const asked = chosen === look;
  const choice = !withCamera && (quick || asked) ? "screen-only" : asked ? look : null;
  const mp4 = useMp4Export(manifest, choice);

  const link = useRef<HTMLAnchorElement>(null);
  const wanted = useRef(false);
  const [downloaded, setDownloaded] = useState<string | null>(null);
  const url = mp4.state === "ready" ? mp4.url : null;

  useEffect(() => {
    if (!url || !wanted.current) return;
    wanted.current = false;
    link.current?.click();
    if (document.activeElement === document.body) link.current?.focus();
  }, [url]);

  const busy = withCamera && mp4.state === "working";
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
    setChosen(look);
  };

  return (
    <section aria-label="Download" className="on-fern flex flex-col gap-3 bg-fern px-6 py-5 text-white">
      {mp4.state === "waiting" && (
        <button type="button" className="button-solid bg-white text-ink" onClick={ask}>
          Download MP4
        </button>
      )}
      {mp4.state === "working" && <Progress fraction={mp4.fraction} onCancel={quick ? undefined : cancel} />}
      {mp4.state === "ready" && (
        <a ref={link} className="button-solid bg-white text-ink" href={mp4.url} download={fileNameFor(manifest.createdAt, "mp4")} onClick={() => setDownloaded(mp4.url)}>
          {downloaded === url ? "Download again" : "Download MP4"} ({formatBytes(mp4.file.size)})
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
          {manifest.sources.map((source) => (
            <OriginalLink key={source.fileName} manifest={manifest} source={source} />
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

function OriginalLink({ manifest, source }: { manifest: RecordingManifest; source: RecordedSource }) {
  const url = useSourceUrl(manifest.id, source.fileName);
  if (!url) return null;
  if (url === UNREADABLE) return <p>The {source.kind} video couldn&apos;t be read.</p>;
  const extension = source.fileName.split(".").pop() ?? "webm";
  const name = source.kind === "camera" ? `camera.${extension}` : extension;
  return (
    <a className="button-solid mt-2 block bg-white text-ink" href={url} download={fileNameFor(manifest.createdAt, name)}>
      Download {source.kind === "camera" ? "camera" : "screen"} video
    </a>
  );
}
