"use client";

import { useState, type ReactNode } from "react";
import type { CapturedSources, RecordingSession } from "@/lib/capture/session";
import type { CameraLook } from "@/lib/export/camera-look";
import { CameraOnVideo, VideoFrame } from "./VideoFrame";
import { FloatingControls } from "./FloatingControls";
import { useFloatingWindow } from "./useFloatingWindow";
import { LOST_TEXT } from "./messages";
import { RecordingControls } from "./RecordingControls";
import { StreamVideo } from "./StreamVideo";
import { useRecordingClock } from "./useRecordingClock";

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
  const [size, setSize] = useState({ width: 1920, height: 1080 });
  const sourceLost = lost.length > 0;
  const { seconds, time, micSilent } = useRecordingClock(session, paused, sourceLost);

  // A window on top of everything would end up in a recording of everything.
  const wholeScreen = session.picture.getVideoTracks()[0]?.getSettings().displaySurface === "monitor";
  const { floating, open, close } = useFloatingWindow(!wholeScreen);

  const { captured } = session;
  const status = (source: keyof CapturedSources) =>
    lost.includes(source) ? "Stopped" : captured[source] ? "On" : "Off";
  const microphone = status("microphone") === "On" && micSilent ? "On, but nothing heard yet" : status("microphone");

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <VideoFrame size={size} className="order-2 aspect-video overflow-hidden rounded-2xl border border-rule bg-ink shadow-md lg:order-1 lg:col-span-8">
        <StreamVideo stream={session.picture} label="Preview of what is being recorded" className="size-full object-contain" onSize={setSize} />
        {session.camera && look.visible && (
          <CameraOnVideo look={look} onLookChange={onLookChange} size={size}>
            <StreamVideo stream={session.camera} label="Preview of your camera" className="size-full object-cover" />
          </CameraOnVideo>
        )}
      </VideoFrame>

      <div className="order-1 lg:order-2 lg:col-span-4">
        <div className="on-fern stage-panel px-5 py-5 text-white">
          <RecordingControls
            seconds={seconds}
            time={time}
            paused={paused}
            finishing={finishing}
            savedBytes={savedBytes}
            onTogglePause={onTogglePause}
            onStop={onStop}
          />
          {open && (
            <button type="button" className="mt-4 mb-2 button-line min-h-11 w-full px-4 py-1.5 text-[15px]" onClick={floating ? close : open}>
              {floating ? "Close the small window" : "Keep these controls on top"}
            </button>
          )}
          {open && wholeScreen && <p className="text-[13px] text-white/85">On top, they may show in your recording, because you&apos;re sharing your whole screen.</p>}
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
          <p role="alert" className="mt-4 rounded-xl border border-rule border-l-4 border-l-record bg-white px-4 py-3 text-[15px] leading-normal font-semibold">
            {lost.map((source) => LOST_TEXT[source]).join(" ")} The screen is still recording.
          </p>
        )}
        <dl className="ui-card mt-4 divide-y divide-rule px-4 text-[14.5px]">
          <Row name="Microphone" warn={micSilent && status("microphone") === "On"}>{microphone}</Row>
          <Row name="Computer sound">{status("computerSound")}</Row>
          <Row name="Camera">{status("camera")}</Row>
        </dl>
        <p className="mt-3.5 text-xs leading-relaxed text-muted">
          You can switch to another tab or window. If your browser closes, reopen ScreenFern in the same browser: you can
          usually get back what was saved. This doesn&apos;t work in private windows.
        </p>
      </div>
    </div>
  );
}

function Row({ name, warn, children }: { name: string; warn?: boolean; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <dt className="text-muted">{name}</dt>
      <dd className={`text-right font-semibold ${warn ? "text-record" : "text-ink"}`}>{children}</dd>
    </div>
  );
}
