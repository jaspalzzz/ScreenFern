"use client";

import { useEffect, useState } from "react";
import type { RecordingSession } from "@/lib/capture/session";
import { formatTime } from "./format";

const REFRESH_MS = 250;
/** Quieter than this for the whole recording so far means the microphone is probably muted. */
const HEARD_LEVEL = 0.01;

/** The time recorded so far, also shown in the tab, and whether the microphone has picked anything up. */
export function useRecordingClock(session: RecordingSession, paused: boolean, sourceLost: boolean) {
  const [seconds, setSeconds] = useState(0);
  const [micHeard, setMicHeard] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(Math.floor(session.elapsedMs / 1000));
      if ((session.microphoneLevel ?? 0) > HEARD_LEVEL) setMicHeard(true);
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [session]);

  const time = formatTime(seconds);
  useEffect(() => {
    const before = document.title;
    return () => {
      document.title = before;
    };
  }, []);
  useEffect(() => {
    document.title = `${sourceLost ? "⚠ " : ""}${paused ? "Paused" : "Recording"} ${time} · ScreenFern`;
  }, [paused, sourceLost, time]);

  return { seconds, time, micSilent: session.captured.microphone && session.microphoneLevel !== null && !micHeard };
}
