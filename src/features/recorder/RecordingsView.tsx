"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CameraLook } from "@/lib/export/camera-look";
import { NO_TRIM, readTrim } from "@/lib/export/trim";
import { holdRecording } from "@/lib/storage/lock";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { CameraOptions } from "./CameraOptions";
import { DownloadPanel } from "./DownloadPanel";
import { RecordingList } from "./RecordingList";
import { RecordingPlayer } from "./RecordingPlayer";
import { useSavedRecordings } from "./useSavedRecordings";
import { forgetStored, useStored } from "./useStored";

const trimKey = (id: string) => `screenfern-trim-${id}`;

interface RecordingsViewProps {
  manifest: RecordingManifest;
  /** The recording just made, if there is one. */
  newId: string | undefined;
  /** Start downloading it straight away. */
  downloadNow: boolean;
  /** Open straight into the dedicated all-recordings library view. */
  initialManageAll?: boolean;
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
  onOpen: (manifest: RecordingManifest, options?: { downloadNow?: boolean }) => void;
  onDone: () => void;
  children: ReactNode;
}

/** Every recording, with one open to watch, adjust and download. */
export function RecordingsView({ manifest, newId, downloadNow, initialManageAll = false, look, onLookChange, onOpen, onDone, children }: RecordingsViewProps) {
  const { saved, failed, rename, remove } = useSavedRecordings();
  const [trim, setTrim] = useStored(trimKey(manifest.id), NO_TRIM, readTrim);
  /** Nothing can change while an MP4 is being made. */
  const [locked, setLocked] = useState(false);
  /** A download asked for before must not begin again if deleting fails. */
  const [deleteTried, setDeleteTried] = useState(false);
  const [closing, setClosing] = useState(false);
  /** Dedicated full-page recordings manager view. */
  const [managingAll, setManagingAll] = useState(initialManageAll);
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);

  // Keep other tabs from listing this recording while it is open here.
  useEffect(() => {
    const held = holdRecording(manifest.id);
    return () => {
      held.then((release) => release()).catch((error: unknown) => console.warn("Could not release the recording", error));
    };
  }, [manifest.id]);

  const open = (next: RecordingManifest, options?: { downloadNow?: boolean }) => {
    setManagingAll(false);
    onOpen(next, options);
    top.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const removeAndMoveOn = async (id: string) => {
    if (id !== manifest.id) {
      await remove(id);
      heading.current?.focus();
      return forgetStored(trimKey(id));
    }
    // Stop playing it and making its MP4 first, or its files cannot be deleted.
    setClosing(true);
    setDeleteTried(true);
    const rest = await remove(id).finally(() => setClosing(false));
    forgetStored(trimKey(id));
    const next = rest.find((r) => r.manifest)?.manifest;
    if (next) {
      onOpen(next);
      heading.current?.focus();
    } else onDone();
  };

  // The list has the latest name; the open manifest is from before any renaming.
  const listed = saved?.find((r) => r.id === manifest.id)?.manifest;
  const name = (listed ?? manifest).name;
  const hasCamera = manifest.sources.some((s) => s.kind === "camera");

  if (managingAll) {
    return (
      <>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.09em] text-fern">Dedicated library</p>
            <h2 ref={heading} tabIndex={-1} id="all-recordings" className="subhead mt-1 outline-none">
              All recordings{saved ? ` (${saved.length})` : ""}
            </h2>
          </div>
          <button type="button" className="button-line px-4 py-2 text-sm text-ink" onClick={() => setManagingAll(false)}>
            ← Back to editor
          </button>
        </div>
        {failed && <p role="alert">The list couldn&apos;t be loaded. Reload the page to try again.</p>}
        {saved && (
          <RecordingList
            recordings={saved}
            asCards
            openId={manifest.id}
            newId={newId}
            locked={locked}
            onOpen={(next) => open(next)}
            onDownload={(next) => open(next, { downloadNow: true })}
            onRename={rename}
            onRemove={removeAndMoveOn}
          />
        )}
        <p className="mt-4 text-sm leading-normal text-muted">
          Kept in this browser until you delete them or clear its data. Anyone using this browser can open them.
        </p>
      </>
    );
  }

  return (
    <>
      {children}
      <div ref={top} className="grid scroll-mt-6 items-start gap-6 lg:grid-cols-12">
        {/* Left: Video Preview & Trimmer */}
        <div className="min-w-0 lg:col-span-8">
          {closing ? (
            <p role="status" className="grid aspect-video place-items-center rounded-2xl bg-surface">Deleting…</p>
          ) : (
            <RecordingPlayer key={manifest.id} manifest={manifest} look={look} onLookChange={onLookChange} trim={trim} onTrimChange={setTrim} locked={locked} />
          )}
        </div>

        {/* Right: Download + Camera Controls immediately visible beside the preview */}
        <div className="min-w-0 lg:col-span-4">
          {!closing && <DownloadPanel key={manifest.id} manifest={manifest} name={name} startNow={downloadNow && !deleteTried} look={look} trim={trim} onBusy={setLocked} />}
          {hasCamera ? (
            <CameraOptions look={look} onLookChange={onLookChange} locked={locked} />
          ) : (
            <div className="ui-card mt-4 p-4 text-sm leading-relaxed text-muted">
              <p className="font-bold text-ink">Trim before you download</p>
              <p className="mt-1">Drag the white handles under the video or pause and press Cut before / Cut after. Need a smaller file to email? Try the{" "}
                <a className="font-semibold text-ink underline underline-offset-4" href="/video-compressor/">video compressor</a>.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Dedicated Grid Library of All Recordings */}
      <section aria-labelledby="all-recordings" className="mt-6 border-t border-rule pt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 ref={heading} tabIndex={-1} id="all-recordings" className="outline-none text-xl font-extrabold tracking-tight text-ink">
              All recordings{saved ? ` (${saved.length})` : ""}
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              Kept in this browser until you delete them or clear its data. Anyone using this browser can open them.
            </p>
          </div>
          {saved && saved.length > 0 && (
            <button type="button" className="button-line px-4 py-2 text-sm text-ink" onClick={() => setManagingAll(true)}>
              Manage all recordings
            </button>
          )}
        </div>
        {failed && <p role="alert">The list couldn&apos;t be loaded. Reload the page to try again.</p>}
        {saved && (
          <RecordingList
            recordings={saved}
            asCards
            openId={manifest.id}
            newId={newId}
            locked={locked}
            onOpen={(next) => open(next)}
            onDownload={(next) => open(next, { downloadNow: true })}
            onRename={rename}
            onRemove={removeAndMoveOn}
          />
        )}
      </section>
    </>
  );
}
