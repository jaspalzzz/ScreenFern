"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { DEFAULT_LOOK, readLook } from "@/lib/export/camera-look";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { findSaved } from "@/lib/storage/recordings";
import { LivePanel } from "./LivePanel";
import { LOST_TEXT, PROBLEM_TEXT } from "./messages";
import { Notice } from "./Notice";
import { RecordingList } from "./RecordingList";
import { RecordingsView } from "./RecordingsView";
import { StartPanel } from "./StartPanel";
import { SuccessBanner } from "./SuccessBanner";
import { useRecorder } from "./useRecorder";
import { useSavedRecordings } from "./useSavedRecordings";
import { useSources } from "./useSources";
import { useStored } from "./useStored";

const BEFORE_RECORDING = ["idle", "choosing", "no-sound", "countdown", "starting"];
const SHOWN_AT_START = 3;
const PROMISES = ["Free", "No sign-up", "No watermark", "Your video never leaves your computer"];
const RECORDINGS_HASH = "#recordings";

/** The whole recorder. `about` and `ad` step aside once recording starts; the ad goes as soon as Start is pressed. */
export function Recorder({ about, ad }: { about: ReactNode; ad: ReactNode }) {
  const recorder = useRecorder();
  const sources = useSources();
  const { phase, review, reset } = recorder;
  const idle = phase.name === "idle";
  const before = BEFORE_RECORDING.includes(phase.name);
  const [look, setLook] = useStored("screenfern-camera", DEFAULT_LOOK, readLook);
  /** Counts deletions, so that the free space is measured again. */
  const [savedChanges, setSavedChanges] = useState(0);

  // When the screen changes, move keyboard and screen-reader focus to its heading.
  const heading = useRef<HTMLHeadingElement>(null);
  const view = before ? "start" : phase.name === "review" ? "recordings" : "live";
  const lastView = useRef(view);
  useLayoutEffect(() => {
    if (lastView.current === view) return;
    lastView.current = view;
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
    // The recordings have their own address, so Back and Reload do what people expect.
    if (view === "recordings" && window.location.hash !== RECORDINGS_HASH) window.history.pushState(null, "", RECORDINGS_HASH);
    if (view !== "recordings" && window.location.hash === RECORDINGS_HASH) window.history.replaceState(null, "", window.location.pathname);
  }, [view]);

  useEffect(() => {
    if (view === "live") return;
    const openNewest = () =>
      findSaved()
        .then((found) => {
          const newest = found.find((r) => r.manifest)?.manifest;
          if (newest) review(newest);
          else window.history.replaceState(null, "", window.location.pathname);
        })
        .catch((error: unknown) => console.error("Could not open the recordings", error));
    const follow = () => {
      const wanted = window.location.hash === RECORDINGS_HASH ? "recordings" : "start";
      if (wanted === view) return;
      if (wanted === "start") reset();
      else if (idle) void openNewest();
    };
    if (view === "start") follow();
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, [idle, reset, review, view]);

  if (before) {
    return (
      <>
        <h1
          ref={heading}
          tabIndex={-1}
          className="headline mt-6 mb-5 text-[length:min(5vw,68px)] leading-[0.95] tracking-[-0.01em] outline-none max-md:text-[length:min(11.5vw,60px)] short:my-3"
        >
          Record your screen. <br className="md:hidden" />
          Saved as you go.
        </h1>
        <StartPanel recorder={recorder} sources={sources} savedChanges={savedChanges} look={look} onLookChange={setLook} />
        <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-1.5">
          {PROMISES.map((promise) => (
            <li key={promise} className="flex items-center gap-2">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" className="size-4 text-fern">
                <path d="M4 13l5 5L20 6" />
              </svg>
              {promise}
            </li>
          ))}
        </ul>
        {idle && <SavedHere onOpen={review} onDeleted={() => setSavedChanges((n) => n + 1)} />}
        {about}
        {idle && ad}
      </>
    );
  }

  if (phase.name === "review") {
    const { manifest, isNew, problem, downloadNow } = phase;
    return (
      <section className="rise-in pt-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h1 ref={heading} tabIndex={-1} className="headline text-[40px] leading-none outline-none lg:text-[56px]">
            Your recordings
          </h1>
          <button type="button" className="button-line" onClick={reset}>
            New recording
          </button>
        </div>
        <RecordingsView
          manifest={manifest}
          newId={recorder.newId}
          downloadNow={downloadNow}
          look={look}
          onLookChange={setLook}
          onOpen={review}
          onDone={reset}
        >
          {isNew && (!problem || problem === "share-ended") && (
            <SuccessBanner
              manifest={manifest}
              detail={problem ? PROBLEM_TEXT[problem] : null}
              onRecordAgain={() => void recorder.start(sources.options)}
            />
          )}
          {problem && problem !== "share-ended" && <Notice>{PROBLEM_TEXT[problem]}</Notice>}
          {/* Ending the share also ends the computer's sound, which is not worth a warning. */}
          {recorder.lost
            .filter((source) => !(problem === "share-ended" && source === "computerSound"))
            .map((source) => (
              <Notice key={source}>{LOST_TEXT[source]}</Notice>
            ))}
        </RecordingsView>
      </section>
    );
  }

  return (
    <section className="rise-in pt-8">
      <h1 ref={heading} tabIndex={-1} className="headline mb-6 text-[40px] leading-none outline-none lg:text-[56px]">
        Screen recorder
      </h1>
      {(phase.name === "live" || phase.name === "finishing") && (
        <LivePanel
          session={phase.session}
          paused={phase.name === "live" && phase.paused}
          finishing={phase.name === "finishing"}
          savedBytes={recorder.savedBytes}
          lost={recorder.lost}
          look={look}
          onLookChange={setLook}
          onTogglePause={recorder.togglePause}
          onStop={recorder.stop}
        />
      )}
    </section>
  );
}

/** Recordings still kept in this browser, shown on the start screen. */
function SavedHere({ onOpen, onDeleted }: { onOpen: (manifest: RecordingManifest, options?: { downloadNow?: boolean }) => void; onDeleted: () => void }) {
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
          <button type="button" className="min-h-11 font-semibold underline underline-offset-4" onClick={() => onOpen(newest)}>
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
