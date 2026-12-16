"use client";

import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import type { RecordingManifest } from "@/lib/storage/manifest";
import type { SavedRecording } from "@/lib/storage/recordings";
import { formatBytes, formatDate, formatTime, nameOf } from "./format";
import { UNREADABLE, useSourceUrl } from "./useSourceUrl";

interface RecordingListProps {
  recordings: SavedRecording[];
  /** Side by side with large pictures, rather than one under another. */
  asCards?: boolean;
  openId?: string;
  newId?: string;
  locked?: boolean;
  onOpen: (manifest: RecordingManifest) => void;
  onDownload?: (manifest: RecordingManifest) => void;
  onRename: (id: string, name: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}

export function RecordingList({ recordings, ...rest }: RecordingListProps) {
  return (
    <ul className={rest.asCards ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "border-b-2 border-ink"}>
      {recordings.map((recording) => (
        <Item key={recording.id} recording={recording} alone={false} {...rest} />
      ))}
    </ul>
  );
}

type ItemProps = Omit<RecordingListProps, "recordings"> & {
  recording: SavedRecording;
  /** The only card, so it lies along the page rather than leave most of it empty. */
  alone?: boolean;
};

function Item({ recording: { id, manifest, bytes }, asCards, alone, openId, newId, locked, onOpen, onDownload, onRename, onRemove }: ItemProps) {
  const [doing, setDoing] = useState<"nothing" | "deleting" | "renaming">("nothing");
  const [problem, setProblem] = useState<string | null>(null);

  // The form that had focus is gone, so hand focus back to the button that opened it.
  const renameButton = useRef<HTMLButtonElement>(null);
  const deleteButton = useRef<HTMLButtonElement>(null);
  const did = useRef(doing);
  useEffect(() => {
    if (doing === "nothing" && did.current !== "nothing") (did.current === "renaming" ? renameButton : deleteButton).current?.focus();
    did.current = doing;
  }, [doing]);

  const name = manifest ? nameOf(manifest) : "A recording that can't be read";
  const length = manifest?.durationMs !== undefined && formatTime(manifest.durationMs / 1000);
  const details = [
    !asCards && length,
    manifest?.name !== undefined && formatDate(manifest.createdAt),
    bytes > 0 && formatBytes(bytes),
    manifest?.status === "recording" && "recovered after being cut off",
  ].filter(Boolean);

  const attempt = (action: Promise<void>, failure: string) =>
    action.catch((error: unknown) => {
      console.error(failure, error);
      setDoing("nothing");
      setProblem(failure);
    });

  const picture = (
    <span className={`relative block aspect-video shrink-0 overflow-hidden rounded-lg bg-ink ${asCards ? `w-full border border-rule ${alone ? "sm:w-72" : ""}` : "w-24"}`}>
      {manifest && <Thumbnail manifest={manifest} />}
      {asCards && id === openId && <span className="absolute top-2 left-2 rounded-full bg-fern px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">Editing</span>}
      {asCards && length && <span className="absolute right-2 bottom-2 rounded-md bg-ink/90 px-1.5 py-0.5 text-xs font-semibold text-white">{length}</span>}
    </span>
  );
  const words = (
    <span className="block min-w-0">
      <span className="block font-semibold [overflow-wrap:anywhere]">
        {name}
        {id === newId && <span className="ml-2 bg-fern px-1.5 py-0.5 text-xs text-white">New</span>}
      </span>
      <span className="block text-sm text-muted">{details.join(" · ")}</span>
    </span>
  );
  const summary = (
    <>
      {picture}
      {words}
    </>
  );
  const layout = alone ? "flex min-w-0 flex-1 gap-x-6 gap-y-2.5 py-3 text-left max-sm:flex-col sm:items-center" : asCards ? "block w-full space-y-2.5 pt-3 text-left" : "flex min-w-0 flex-1 items-center gap-3 p-2.5 text-left";

  if (doing === "deleting") {
    return (
      <li className={asCards ? "ui-card bg-surface p-4" : "border-t-2 border-ink bg-surface p-3"}>
        <p className="mb-3 font-semibold">Delete this recording? You can&apos;t undo this.</p>
        <span className="flex gap-2.5">
          <button type="button" className="button-solid bg-ink py-2 text-white" onClick={() => void attempt(onRemove(id), "This couldn't be deleted. Close other ScreenFern tabs and try again.")}>
            Yes, delete
          </button>
          <button type="button" autoFocus className="button-line py-2" onClick={() => setDoing("nothing")}>
            Keep it
          </button>
        </span>
      </li>
    );
  }
  if (doing === "renaming" && manifest) {
    return (
      <li className={asCards ? "ui-card bg-surface p-4" : "border-t-2 border-ink bg-surface p-3"}>
        <RenameForm
          name={manifest.name ?? ""}
          onCancel={() => setDoing("nothing")}
          onSave={(next) => void attempt(onRename(id, next).then(() => setDoing("nothing")), "This couldn't be renamed. Please try again.")}
        />
      </li>
    );
  }
  return (
    <li
      className={
        asCards
          ? `ui-card flex flex-col p-3.5 transition-colors ${id === openId ? "border-fern ring-1 ring-fern/25" : "hover:border-fern/60"}`
          : `border-t-2 border-ink transition-colors ${id === openId ? "bg-surface" : "hover:bg-surface"}`
      }
    >
      <div className={alone ? "flex gap-x-4 max-sm:flex-col sm:items-center" : asCards ? "flex flex-1 flex-col justify-between" : "flex items-center"}>
        {manifest ? (
          <button type="button" disabled={locked} aria-current={id === openId || undefined} className={asCards ? "block w-full space-y-2.5 text-left" : layout} onClick={() => onOpen(manifest)}>
            {summary}
            <span className="sr-only">Open recording</span>
          </button>
        ) : (
          <div className={asCards ? "block w-full space-y-2.5 text-left" : layout}>{summary}</div>
        )}
        <div className={`flex items-center ${asCards ? "mt-3 border-t border-rule pt-2.5" : ""}`}>
          {manifest && onDownload && (
            <button type="button" aria-label={`Download: ${name}`} className="button-line mr-auto px-4 py-2 text-[15px]" onClick={() => onDownload(manifest)}>
              Download
            </button>
          )}
          {manifest && (
            <IconButton ref={renameButton} label={`Rename recording: ${name}`} title="Rename" onClick={() => setDoing("renaming")}>
              <path d="M4 20l1-5L16 4l4 4L9 19z" />
            </IconButton>
          )}
          <IconButton ref={deleteButton} label={`Delete recording: ${name}`} title="Delete" disabled={locked} onClick={() => setDoing("deleting")}>
            <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
          </IconButton>
        </div>
      </div>
      {problem && (
        <p role="alert" className="px-3 pb-3 text-sm">
          {problem}
        </p>
      )}
    </li>
  );
}

function IconButton({ ref, label, title, disabled, onClick, children }: { ref: Ref<HTMLButtonElement>; label: string; title: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button ref={ref} type="button" aria-label={label} title={title} disabled={disabled} className="grid h-11 w-10 shrink-0 place-items-center text-muted hover:text-ink disabled:opacity-50" onClick={onClick}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
        {children}
      </svg>
    </button>
  );
}

const MAX_NAME_LENGTH = 80;

function RenameForm({ name, onSave, onCancel }: { name: string; onSave: (name: string) => void; onCancel: () => void }) {
  const [typed, setTyped] = useState(name);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(typed.trim());
      }}
      onKeyDown={(event) => event.key === "Escape" && onCancel()}
    >
      <label className="block text-sm font-semibold">
        Name
        <input
          autoFocus
          type="text"
          maxLength={MAX_NAME_LENGTH}
          value={typed}
          placeholder="Leave empty to use the date"
          className="mt-1 block w-full rounded-[10px] border-2 border-ink bg-white px-3 py-2 text-base font-normal"
          onChange={(event) => setTyped(event.target.value)}
        />
      </label>
      <span className="mt-3 flex gap-2.5">
        <button type="submit" className="button-solid bg-ink py-2 text-white">
          Save name
        </button>
        <button type="button" className="button-line py-2" onClick={onCancel}>
          Cancel
        </button>
      </span>
    </form>
  );
}

function Thumbnail({ manifest }: { manifest: RecordingManifest }) {
  const url = useSourceUrl(manifest.id, manifest.sources.find((s) => s.kind === "screen")?.fileName);
  if (!url || url === UNREADABLE) return null;
  // "metadata" (even with #t=) leaves a fresh recording black in Chrome: no frame is decoded until there is picture data.
  // The file is local, so "auto" reads from disk, never the network.
  return <video aria-hidden="true" tabIndex={-1} src={url} preload="auto" muted playsInline className="size-full object-cover" />;
}
