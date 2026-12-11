"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { keptPart, withEnd, withStart, type Trim } from "@/lib/export/trim";
import { formatExact, formatTime } from "./format";

const SEEK_STEP_SECONDS = 5;
const TRIM_STEP_SECONDS = 0.1;
const BIG_TRIM_STEP_SECONDS = 1;

interface TimelineProps {
  noun: "recording" | "video";
  time: number;
  length: number;
  trim: Trim;
  locked: boolean;
  onSeek: (seconds: number) => void;
  onTrimChange: (trim: Trim) => void;
}

/** Where playback is, with a handle at each end of the part that will be kept. */
export function Timeline({ noun, time, length, trim, locked, onSeek, onTrimChange }: TimelineProps) {
  const bar = useRef<HTMLDivElement>(null);
  const { start, end } = keptPart(trim, length);
  const percent = (seconds: number) => `${length > 0 ? (100 * Math.min(seconds, length)) / length : 0}%`;

  const move = (side: "start" | "end", to: number) => {
    const next = side === "start" ? withStart(trim, to, length) : withEnd(trim, to, length);
    onTrimChange(next);
    const kept = keptPart(next, length);
    onSeek(kept[side]);
  };
  const onDrag = (side: "start" | "end", x: number) => {
    const area = bar.current?.getBoundingClientRect();
    if (area) move(side, ((x - area.left) / area.width) * length);
  };
  const handle = (side: "start" | "end") => ({ side, at: side === "start" ? start : end, length, left: percent(side === "start" ? start : end), locked, onMove: (to: number) => move(side, to), onDrag: (x: number) => onDrag(side, x) });

  return (
    <div className="px-8">
      <div ref={bar} className="relative h-12">
        <div aria-hidden="true" className="absolute inset-x-0 top-2 bottom-2 bg-white/15" />
        <div aria-hidden="true" className="absolute top-2 bottom-2 bg-fern" style={{ left: percent(start), right: `calc(100% - ${percent(end)})` }} />
        <input
          type="range"
          aria-label={`Place in the ${noun}`}
          aria-valuetext={`${formatTime(time)} of ${formatTime(length)}`}
          className="timeline absolute inset-0 h-full w-full"
          min={0}
          max={length || 1}
          step={0.1}
          value={Math.min(time, length || 1)}
          onChange={(event) => onSeek(event.target.valueAsNumber)}
          onKeyDown={(event) => {
            const step = { ArrowRight: SEEK_STEP_SECONDS, ArrowLeft: -SEEK_STEP_SECONDS }[event.key];
            if (!step) return;
            event.preventDefault();
            onSeek(Math.min(length, Math.max(0, time + step)));
          }}
        />
        <Handle {...handle("start")} />
        <Handle {...handle("end")} />
      </div>
    </div>
  );
}

interface HandleProps {
  side: "start" | "end";
  at: number;
  length: number;
  left: string;
  locked: boolean;
  onMove: (to: number) => void;
  /** Where on the page its edge has been dragged to. */
  onDrag: (x: number) => void;
}

function Handle({ side, at, length, left, locked, onMove, onDrag }: HandleProps) {
  /** How far from the handle's edge it was picked up, so it does not jump. */
  const grip = useRef<number | null>(null);
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (locked || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const { left, right } = event.currentTarget.getBoundingClientRect();
    grip.current = event.clientX - (side === "start" ? right : left);
  };
  const stop = () => {
    grip.current = null;
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (locked) return;
    const step = event.shiftKey ? BIG_TRIM_STEP_SECONDS : TRIM_STEP_SECONDS;
    const to = { ArrowLeft: at - step, ArrowDown: at - step, ArrowRight: at + step, ArrowUp: at + step, Home: 0, End: length }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    onMove(to);
  };
  return (
    <div
      role="slider"
      tabIndex={locked ? -1 : 0}
      aria-label={side === "start" ? "Trim the start" : "Trim the end"}
      aria-disabled={locked}
      aria-valuemin={0}
      aria-valuemax={length}
      aria-valuenow={at}
      aria-valuetext={formatExact(at)}
      title={side === "start" ? "Drag to trim the start, or use the arrow keys" : "Drag to trim the end, or use the arrow keys"}
      className={`absolute inset-y-0 grid w-6 touch-none place-items-center bg-white text-ink ${side === "start" ? "-translate-x-full" : ""} ${locked ? "opacity-50" : "cursor-ew-resize"}`}
      style={{ left }}
      onPointerDown={onPointerDown}
      onPointerMove={(event) => grip.current !== null && onDrag(event.clientX - grip.current)}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={onKeyDown}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="size-4">
        <path d={side === "start" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
      </svg>
    </div>
  );
}
