"use client";

import { useRef } from "react";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { Notice } from "./Notice";
import { RecordingList } from "./RecordingList";
import { useSavedRecordings } from "./useSavedRecordings";

const SHOWN_AT_START = 3;

/** Recordings still kept in this browser, shown on the start screen. */
export function SavedHere({ onOpen, onDeleted }: { onOpen: (manifest: RecordingManifest, options?: { downloadNow?: boolean; manageAll?: boolean }) => void; onDeleted: () => void }) {
  const { saved, failed, rename, remove } = useSavedRecordings();
  const heading = useRef<HTMLHeadingElement>(null);
  if (failed) return <div className="mt-6"><Notice>ScreenFern couldn&apos;t check for saved recordings. Reload the page to try again.</Notice></div>;
  if (!saved?.length) return null;
  const newest = saved.find((r) => r.manifest)?.manifest;
  return (
    <section aria-labelledby="saved" className="mt-7">
      <div className="mb-2 flex min-h-11 items-center justify-between gap-3">
        <h2 ref={heading} tabIndex={-1} id="saved" className="outline-none text-lg font-bold">
          Your recordings ({saved.length})
        </h2>
        {saved.length > SHOWN_AT_START && newest && (
          <button type="button" className="button-line min-h-11 px-4 py-1.5 text-[15px]" onClick={() => onOpen(newest, { manageAll: true })}>
            See all
          </button>
        )}
      </div>
      <RecordingList
        recordings={saved.slice(0, SHOWN_AT_START)}
        asCards
        onOpen={onOpen}
        onDownload={(manifest) => onOpen(manifest, { downloadNow: true })}
        onRename={rename}
        onRemove={async (id) => {
          await remove(id);
          onDeleted();
          heading.current?.focus();
        }}
      />
    </section>
  );
}
