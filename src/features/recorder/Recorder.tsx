"use client";

import { useRef, useState, type ReactNode } from "react";
import { RecordingSession } from "@/lib/capture/session";
import { DEFAULT_LOOK, readLook } from "@/lib/export/camera-look";
import { LivePanel } from "./LivePanel";
import { Promises } from "./Promises";
import { Review } from "./Review";
import { SavedHere } from "./SavedHere";
import { StartPanel } from "./StartPanel";
import { BEFORE_RECORDING, useRecorder } from "./useRecorder";
import { useRecordingsAddress } from "./useRecordingsAddress";
import { useSources } from "./useSources";
import { useStored } from "./useStored";

/** The whole recorder. `about` steps aside once recording starts. */
export function Recorder({ about }: { about: ReactNode }) {
  const recorder = useRecorder();
  const sources = useSources();
  const { phase, review, reset } = recorder;
  const idle = phase.name === "idle";
  const before = BEFORE_RECORDING.includes(phase.name);
  const [look, setLook] = useStored("screenfern-camera", DEFAULT_LOOK, readLook);
  /** Counts deletions, so that the free space is measured again. */
  const [savedChanges, setSavedChanges] = useState(0);

  const heading = useRef<HTMLHeadingElement>(null);
  const view = before ? "start" : phase.name === "review" ? "recordings" : "live";
  useRecordingsAddress({ view, idle, heading, review, reset });

  const start = () =>
    void recorder.start({
      prepare: (events) => RecordingSession.prepare(sources.options, events),
      wantsComputerSound: sources.options.computerSound,
      pictureEnded: "share-ended",
    });

  if (before) {
    return (
      <>
        <div className="mt-6 mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 max-md:mt-4 max-md:mb-3 short:my-3">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-fern-border bg-fern-soft px-3 py-1 text-xs font-bold text-fern-deep max-md:hidden short:hidden">
              <span aria-hidden="true" className="size-2 rounded-full bg-fern" />
              100% In-Browser · Zero Uploads · Saved As You Go
            </p>
            <h1
              ref={heading}
              tabIndex={-1}
              className="headline text-[length:min(4.7vw,62px)] leading-[0.95] tracking-[-0.015em] outline-none max-md:text-[length:min(11vw,54px)]"
            >
              Free screen recorder. <br className="md:hidden" />
              Saved as you go.
            </h1>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-muted max-lg:max-w-xl max-md:hidden short:hidden">
            Record your screen, voice and camera in one click, then trim and download a clean MP4—without installing an app or creating an account.
          </p>
        </div>
        <StartPanel recorder={recorder} onStart={start} sources={sources} savedChanges={savedChanges} look={look} onLookChange={setLook} />
        <Promises />
        {idle && <SavedHere onOpen={review} onDeleted={() => setSavedChanges((n) => n + 1)} />}
        {about}
      </>
    );
  }

  if (phase.name === "review") {
    return <Review recorder={recorder} phase={phase} heading={heading} look={look} onLookChange={setLook} onRecordAgain={start} />;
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
