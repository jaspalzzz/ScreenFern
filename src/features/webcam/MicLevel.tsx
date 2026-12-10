"use client";

import { useEffect, useRef } from "react";
import { measureLevel } from "@/lib/capture/level-meter";

const REFRESH_MS = 80;
/** Ordinary speech peaks well below full, so the bar is stretched to move visibly. */
const STRETCH = 2.5;

/** A bar that moves with the microphone, so people can see it hears them before they record. */
export function MicLevel({ stream }: { stream: MediaStream }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let meter: ReturnType<typeof measureLevel>;
    try {
      meter = measureLevel(stream);
    } catch (error) {
      console.warn("The microphone level cannot be shown", error);
      return;
    }
    const timer = setInterval(() => {
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, meter.read() * STRETCH)})`;
    }, REFRESH_MS);
    return () => {
      clearInterval(timer);
      meter.close();
    };
  }, [stream]);
  return (
    <div className="mt-2 flex items-center gap-3 text-sm">
      <span className="shrink-0">Say something</span>
      <div aria-hidden="true" className="h-2.5 flex-1 bg-white/25">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-white transition-transform duration-75" />
      </div>
    </div>
  );
}
