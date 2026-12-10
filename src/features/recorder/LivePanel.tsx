"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CapturedSources, RecordingSession } from "@/lib/capture/session";
import type { CameraLook } from "@/lib/export/camera-look";
import { CameraOnVideo, VideoFrame, type FrameSize } from "./VideoFrame";
import { FloatingControls } from "./FloatingControls";
import { useFloatingWindow } from "./useFloatingWindow";
import { formatBytes, formatTime } from "./format";
import { LOST_TEXT } from "./messages";

const STRIP_SECONDS = 30;
const REFRESH_MS = 250;
/** Quieter than this for the whole recording so far means the microphone is probably muted. */
const HEARD_LEVEL = 0.01;

interface LivePanelProps {
  session: RecordingSession;
  paused: boolean;
  savedBytes: number;
  lost: readonly (keyof CapturedSources)[];
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
  finishing: boolean;
  onTogglePause: () => void;
  onStop: () => void;
}

export function LivePanel({ session, paused, savedBytes, lost, look, onLookChange, finishing, onTogglePause, onStop }: LivePanelProps) {
  const [seconds, setSeconds] = useState(0);
  const [size, setSize] = useState({ width: 1920, height: 1080 });
  const [micHeard, setMicHeard] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(Math.floor(session.elapsedMs / 1000));
      if ((session.microphoneLevel ?? 0) > HEARD_LEVEL) setMicHeard(true);
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [session]);

  const time = formatTime(seconds);
  const sourceLost = lost.length > 0;
  useEffect(() => {
    const before = document.title;
    return () => {
      document.title = before;
    };
  }, []);
  useEffect(() => {
    document.title = `${sourceLost ? "⚠ " : ""}${paused ? "Paused" : "Recording"} ${time} · ScreenFern`;
  }, [paused, sourceLost, time]);

  // A window on top of everything would end up in a recording of everything.
  const wholeScreen = session.screen.getVideoTracks()[0]?.getSettings().displaySurface === "monitor";
  const { floating, open, close } = useFloatingWindow(!wholeScreen);

  const { captured } = session;
  const status = (source: keyof CapturedSources) =>
    lost.includes(source) ? "Stopped" : captured[source] ? "On" : "Off";
  const microphone =
    status("microphone") !== "On" || micHeard || session.microphoneLevel === null
      ? status("microphone")
      : "On, but nothing heard yet";

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <VideoFrame size={size} className="order-2 aspect-video border-2 border-ink bg-surface lg:order-1 lg:col-span-8">
        <StreamVideo stream={session.screen} label="Preview of what is being recorded" className="size-full object-contain" onSize={setSize} />
        {session.camera && look.visible && (
          <CameraOnVideo look={look} onLookChange={onLookChange} size={size}>
            <StreamVideo stream={session.camera} label="Preview of your camera" className="size-full object-cover" />
          </CameraOnVideo>
        )}
      </VideoFrame>

      <div className="order-1 border-ink lg:order-2 lg:col-span-4 lg:border-t-2">
        <div className="on-fern bg-fern px-6 py-5 text-white">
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
          <p className="mt-1.5 text-[13px]">Saved to this computer: {formatBytes(savedBytes)}</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button type="button" className="button-line px-3" disabled={finishing} onClick={onTogglePause}>
              {paused ? "Resume" : "Pause"}
            </button>
            <button type="button" className="button-solid bg-white px-3 text-ink" disabled={finishing} onClick={onStop}>
              {finishing ? "Saving…" : "Stop and save"}
            </button>
          </div>
          {open && (
            <button type="button" className="mt-2 min-h-11 text-sm font-semibold underline underline-offset-4" onClick={floating ? close : open}>
              {floating ? "Close the small window" : "Keep these controls on top"}
            </button>
          )}
          {open && wholeScreen && <p className="text-[13px]">On top, they may show in your recording, because you&apos;re sharing your whole screen.</p>}
        </div>
        {floating && (
          <FloatingControls
            inWindow={floating}
            time={time}
            paused={paused}
            finishing={finishing}
            savedBytes={savedBytes}
            sourceLost={sourceLost}
            onTogglePause={onTogglePause}
            onStop={onStop}
          />
        )}
        {sourceLost && (
          <p role="alert" className="border-b-2 border-ink bg-surface px-4 py-3 text-[15px] leading-normal font-semibold">
            {lost.map((source) => LOST_TEXT[source]).join(" ")} The screen is still recording.
          </p>
        )}
        <dl className="text-[15px]">
          <Row name="Microphone">{microphone}</Row>
          <Row name="Computer sound">{status("computerSound")}</Row>
          <Row name="Camera">{status("camera")}</Row>
        </dl>
        <p className="mt-3.5 text-sm leading-normal text-muted">
          You can switch to another tab or window. If your browser closes, reopen ScreenFern in the same browser: you can
          usually get back what was saved. This doesn&apos;t work in private windows.
        </p>
      </div>
    </div>
  );
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-b border-rule py-3">
      <dt className="text-muted">{name}</dt>
      <dd className="text-right font-semibold">{children}</dd>
    </div>
  );
}

interface StreamVideoProps {
  stream: MediaStream;
  label: string;
  className: string;
  onSize?: (size: FrameSize) => void;
}

function StreamVideo({ stream, label, className, onSize }: StreamVideoProps) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (video.current) video.current.srcObject = stream;
  }, [stream]);
  return (
    <video
      ref={video}
      aria-label={label}
      className={className}
      autoPlay
      muted
      playsInline
      onResize={({ currentTarget: { videoWidth: width, videoHeight: height } }) => width > 0 && onSize?.({ width, height })}
    />
  );
}
