"use client";

import { formatBytes } from "./format";

const STRIP_SECONDS = 30;

interface RecordingControlsProps {
  seconds: number;
  time: string;
  paused: boolean;
  finishing: boolean;
  savedBytes: number;
  onTogglePause: () => void;
  onStop: () => void;
}

/** The timer, the bar that fills as the recording is saved, Pause and Stop. Goes on a green panel. */
export function RecordingControls({ seconds, time, paused, finishing, savedBytes, onTogglePause, onStop }: RecordingControlsProps) {
  return (
    <>
      <p role="status" className="text-sm font-semibold">
        <span aria-hidden="true">{paused ? "❚❚" : <span className="pulse">●</span>} </span>
        {finishing ? "Saving the last second" : paused ? "Paused" : "Recording"}
      </p>
      <p role="timer" className="mt-1.5 text-[72px] leading-[0.95] font-bold [font-stretch:70%] tabular-nums xl:text-[96px]">
        {time}
      </p>
      <div aria-hidden="true" className="mt-3.5 grid grid-cols-[repeat(30,minmax(0,1fr))] gap-0.5">
        {Array.from({ length: STRIP_SECONDS }, (_, i) => (
          <span key={i} className={`h-5 ${i < Math.min(seconds, STRIP_SECONDS) ? "bg-white" : "bg-white/25"}`} />
        ))}
      </div>
      <p className="mt-1.5 text-[13px]">Saved to this device: {formatBytes(savedBytes)}</p>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button type="button" className="button-line px-3" disabled={finishing} onClick={onTogglePause}>
          {paused ? "Resume" : "Pause"}
        </button>
        <button type="button" className="button-solid bg-white px-3 text-ink" disabled={finishing} onClick={onStop}>
          {finishing ? "Saving…" : "Stop and save"}
        </button>
      </div>
    </>
  );
}
