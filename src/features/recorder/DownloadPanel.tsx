"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CameraLook } from "@/lib/export/camera-look";
import type { ExportRequest } from "@/lib/export/export.worker";
import { isTrimmed, type Trim } from "@/lib/export/trim";
import type { RecordedSource, RecordingManifest } from "@/lib/storage/manifest";
import { exportFile, readSource } from "@/lib/storage/recordings";
import { useKeepFocus } from "@/features/site/useKeepFocus";
import { useLeaveWarning } from "@/features/site/useLeaveWarning";
import { ExportProgress } from "./ExportProgress";
import { fileNameFor, formatBytes } from "./format";
import { useExport, type ExportChoice, type PrepareExport } from "./useExport";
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

async function exportRequest(manifest: RecordingManifest, { look, trim }: ExportChoice): Promise<ExportRequest> {
  const screen = manifest.sources.find((s) => s.kind === "screen");
  const camera = look === null ? undefined : manifest.sources.find((s) => s.kind === "camera");
  if (!screen) throw new Error("The recording has no screen video");
  return {
    destination: await exportFile(manifest.id),
    screen: await readSource(manifest.id, screen.fileName),
    camera: camera && look ? {
      file: await readSource(manifest.id, camera.fileName),
      delaySeconds: (camera.startOffsetMs - screen.startOffsetMs) / 1000,
      look,
    } : undefined,
    trim,
  };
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
  const prepare = useCallback<PrepareExport>((choice) => exportRequest(manifest, choice), [manifest]);
  const mp4 = useExport(prepare, quick || chosen === wish ? wish : null);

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

  useLeaveWarning(busy);
  const { box, keep } = useKeepFocus(mp4.state);

  const cancel = () => {
    keep();
    wanted.current = false;
    setChosen(null);
  };
  const ask = () => {
    keep();
    wanted.current = true;
    setChosen(wish);
  };

  return (
    <section ref={box} tabIndex={-1} aria-label="Download" className="outline-none on-fern stage-panel flex flex-col gap-3 px-5 py-5 text-white">
      {mp4.state === "waiting" && (
        <button type="button" className="button-solid bg-white text-ink" onClick={ask}>
          {isTrimmed(trim) ? "Download trimmed MP4" : "Download MP4"}
        </button>
      )}
      {mp4.state === "working" && <ExportProgress noun="MP4" fraction={mp4.fraction} onCancel={quick ? undefined : cancel} />}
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
            {mp4.problem === "no-space"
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
