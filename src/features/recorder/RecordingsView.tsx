"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CameraLook } from "@/lib/export/camera-look";
import { holdRecording } from "@/lib/storage/lock";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { CameraOptions } from "./CameraOptions";
import { DownloadPanel } from "./DownloadPanel";
import { Player } from "./Player";
import { RecordingList } from "./RecordingList";
import { useSavedRecordings } from "./useSavedRecordings";

interface RecordingsViewProps {
  manifest: RecordingManifest;
  /** The recording just made, if there is one. */
  newId: string | undefined;
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
  onOpen: (manifest: RecordingManifest) => void;
  onDone: () => void;
  children: ReactNode;
}

/** Every recording, with one open to watch, adjust and download. */
export function RecordingsView({ manifest, newId, look, onLookChange, onOpen, onDone, children }: RecordingsViewProps) {
  const { saved, failed, remove } = useSavedRecordings();
  /** The camera cannot change while it is being put into an MP4. */
  const [locked, setLocked] = useState(false);
  const [closing, setClosing] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  // Keep other tabs from listing this recording while it is open here.
  useEffect(() => {
    const held = holdRecording(manifest.id);
    return () => {
      held.then((release) => release()).catch((error: unknown) => console.warn("Could not release the recording", error));
    };
  }, [manifest.id]);

  const open = (next: RecordingManifest) => {
    onOpen(next);
    top.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const removeAndMoveOn = async (id: string) => {
    if (id !== manifest.id) return void (await remove(id));
    // Stop playing it and making its MP4 first, or its files cannot be deleted.
    setClosing(true);
    const rest = await remove(id).finally(() => setClosing(false));
    const next = rest.find((r) => r.manifest)?.manifest;
    if (next) onOpen(next);
    else onDone();
  };

  const hasCamera = manifest.sources.some((s) => s.kind === "camera");
  return (
    <>
      {children}
      <div ref={top} className="grid scroll-mt-6 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          {closing ? (
            <p role="status" className="grid aspect-video place-items-center bg-surface">Deleting…</p>
          ) : (
            <Player key={manifest.id} manifest={manifest} look={look} onLookChange={onLookChange} locked={locked} />
          )}
          {hasCamera && <CameraOptions look={look} onLookChange={onLookChange} locked={locked} />}
        </div>
        <div className="min-w-0 lg:col-span-4">
          {!closing && <DownloadPanel key={manifest.id} manifest={manifest} look={look} onBusy={setLocked} />}
          <section aria-labelledby="all-recordings" className="mt-6">
            <h2 id="all-recordings" className="mb-2 text-lg font-bold">
              All recordings{saved ? ` (${saved.length})` : ""}
            </h2>
            {failed && <p role="alert">The list couldn&apos;t be loaded. Reload the page to try again.</p>}
            {saved && <RecordingList recordings={saved} openId={manifest.id} newId={newId} onOpen={open} onRemove={removeAndMoveOn} />}
            <p className="mt-3 text-sm leading-normal text-muted">
              Kept in this browser until you delete them or clear its data. Anyone using this browser can open them.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
