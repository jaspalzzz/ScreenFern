"use client";

import { createPortal } from "react-dom";
import { formatBytes } from "./format";

interface FloatingControlsProps {
  inWindow: Window;
  time: string;
  paused: boolean;
  finishing: boolean;
  savedBytes: number;
  sourceLost: boolean;
  onTogglePause: () => void;
  onStop: () => void;
}

/** The timer, Pause and Stop, in a small window over whatever is being recorded. */
export function FloatingControls({ inWindow, time, paused, finishing, savedBytes, sourceLost, onTogglePause, onStop }: FloatingControlsProps) {
  return createPortal(
    <div className="on-fern flex min-h-screen flex-col justify-center bg-fern px-4 py-3 text-white">
      <p className="flex justify-between gap-3 text-sm font-semibold">
        <span>
          <span aria-hidden="true">{paused ? "❚❚" : <span className="pulse">●</span>} </span>
          {finishing ? "Saving" : paused ? "Paused" : "Recording"}
        </span>
        <span>{sourceLost ? "⚠ A source stopped" : `Saved ${formatBytes(savedBytes)}`}</span>
      </p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p role="timer" className="text-[46px] leading-none font-bold [font-stretch:70%] tabular-nums">
          {time}
        </p>
        <div className="flex gap-2">
          <button type="button" className="button-line px-3 py-2.5 text-[15px]" disabled={finishing} onClick={onTogglePause}>
            {paused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            className="button-solid bg-white px-4 py-2.5 text-[15px] text-ink"
            disabled={finishing}
            onClick={() => {
              window.focus();
              onStop();
            }}
          >
            Stop
          </button>
        </div>
      </div>
    </div>,
    inWindow.document.body,
  );
}
