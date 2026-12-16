"use client";

import type { RefObject } from "react";
import type { CameraLook } from "@/lib/export/camera-look";
import { LOST_TEXT, PROBLEM_TEXT, type Problem } from "./messages";
import { Notice } from "./Notice";
import { RecordingsView } from "./RecordingsView";
import { SuccessBanner } from "./SuccessBanner";
import type { RecorderPhase, useRecorder } from "./useRecorder";

/** Ways a recording can end by itself with nothing lost. */
const ENDED_WELL: Problem[] = ["share-ended"];

interface ReviewProps {
  recorder: ReturnType<typeof useRecorder>;
  phase: Extract<RecorderPhase, { name: "review" }>;
  heading: RefObject<HTMLHeadingElement | null>;
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
  onRecordAgain: () => void;
}

/** The saved recordings, opened at one of them, with word of how the latest went. */
export function Review({ recorder, phase, heading, look, onLookChange, onRecordAgain }: ReviewProps) {
  const { manifest, isNew, problem, downloadNow, manageAll } = phase;
  return (
    <section className="rise-in pt-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h1 ref={heading} tabIndex={-1} className="headline text-[40px] leading-none outline-none lg:text-[56px]">
          Your recordings
        </h1>
        <button type="button" className="button-line" onClick={recorder.reset}>
          New recording
        </button>
      </div>
      <RecordingsView
        manifest={manifest}
        newId={recorder.newId}
        downloadNow={downloadNow}
        initialManageAll={manageAll}
        look={look}
        onLookChange={onLookChange}
        onOpen={recorder.review}
        onDone={recorder.reset}
      >
        {isNew && (!problem || ENDED_WELL.includes(problem)) && (
          <SuccessBanner
            manifest={manifest}
            detail={problem ? PROBLEM_TEXT[problem] : null}
            onRecordAgain={onRecordAgain}
          />
        )}
        {problem && !ENDED_WELL.includes(problem) && <Notice>{PROBLEM_TEXT[problem]}</Notice>}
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
