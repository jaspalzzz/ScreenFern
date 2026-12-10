"use client";

import { useState } from "react";
import type { RecordingManifest } from "@/lib/storage/manifest";
import type { SavedRecording } from "@/lib/storage/recordings";
import { formatBytes, formatDate, formatTime } from "./format";
import { UNREADABLE, useSourceUrl } from "./useSourceUrl";

interface RecordingListProps {
  recordings: SavedRecording[];
  openId?: string;
  newId?: string;
  onOpen: (manifest: RecordingManifest) => void;
  onRemove: (id: string) => Promise<void>;
}

export function RecordingList({ recordings, ...rest }: RecordingListProps) {
  return (
    <ul className="border-b-2 border-ink">
      {recordings.map((recording) => (
        <Item key={recording.id} recording={recording} {...rest} />
      ))}
    </ul>
  );
}

type ItemProps = Omit<RecordingListProps, "recordings"> & { recording: SavedRecording };

function Item({ recording: { id, manifest, bytes }, openId, newId, onOpen, onRemove }: ItemProps) {
  const [asking, setAsking] = useState(false);
  const [problem, setProblem] = useState(false);
  const name = manifest ? formatDate(manifest.createdAt) : "A recording that can't be read";
  const details = [
    manifest?.durationMs !== undefined && formatTime(manifest.durationMs / 1000),
    bytes > 0 && formatBytes(bytes),
    manifest?.status === "recording" && "cut off before it finished",
  ].filter(Boolean);

  const remove = () =>
    onRemove(id).catch((error: unknown) => {
      console.error("Could not delete the recording", error);
      setAsking(false);
      setProblem(true);
    });

  const summary = (
    <>
      <span className="relative block aspect-video w-28 shrink-0 overflow-hidden bg-ink">{manifest && <Thumbnail manifest={manifest} />}</span>
      <span className="min-w-0">
        <span className="block font-semibold">
          {name}
          {id === newId && <span className="ml-2 bg-fern px-1.5 py-0.5 text-xs text-white">New</span>}
        </span>
        <span className="block text-sm text-muted">{details.join(" · ")}</span>
      </span>
    </>
  );

  if (asking) {
    return (
      <li className="border-t-2 border-ink bg-surface p-3">
        <p className="mb-3 font-semibold">Delete this recording? You can&apos;t undo this.</p>
        <span className="flex gap-2.5">
          <button type="button" className="button-solid bg-ink py-2 text-white" onClick={() => void remove()}>
            Yes, delete
          </button>
          <button type="button" autoFocus className="button-line py-2" onClick={() => setAsking(false)}>
            Keep it
          </button>
        </span>
      </li>
    );
  }
  return (
    <li className={`border-t-2 border-ink transition-colors ${id === openId ? "bg-surface" : "hover:bg-surface"}`}>
      <div className="flex items-center">
        {manifest ? (
          <button type="button" aria-current={id === openId || undefined} className="flex min-w-0 flex-1 items-center gap-3 p-2.5 text-left" onClick={() => onOpen(manifest)}>
            {summary}
            <span className="sr-only">Open recording</span>
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-3 p-2.5">{summary}</div>
        )}
        <button type="button" aria-label={`Delete recording: ${name}`} title="Delete" className="grid size-11 shrink-0 place-items-center text-muted hover:text-ink" onClick={() => setAsking(true)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
            <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
          </svg>
        </button>
      </div>
      {problem && (
        <p role="alert" className="px-3 pb-3 text-sm">
          This couldn&apos;t be deleted. Close other ScreenFern tabs and try again.
        </p>
      )}
    </li>
  );
}

function Thumbnail({ manifest }: { manifest: RecordingManifest }) {
  const url = useSourceUrl(manifest.id, manifest.sources.find((s) => s.kind === "screen")?.fileName);
  if (!url || url === UNREADABLE) return null;
  return <video aria-hidden="true" tabIndex={-1} src={url} preload="metadata" muted playsInline className="size-full object-cover" />;
}
