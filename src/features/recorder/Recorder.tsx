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
        <h1
          ref={heading}
          tabIndex={-1}
          className="headline mt-6 mb-5 text-[length:min(5vw,68px)] leading-[0.95] tracking-[-0.01em] outline-none max-md:text-[length:min(11.5vw,60px)] short:my-3"
        >
          Record your screen. <br className="md:hidden" />
          Saved as you go.
        </h1>
        <StartPanel recorder={recorder} onStart={start} sources={sources} savedChanges={savedChanges} look={look} onLookChange={setLook} />
        <Promises />
        {idle && <SavedHere onOpen={review} onDeleted={() => setSavedChanges((n) => n + 1)} />}
        {about}
        {idle && ad}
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
