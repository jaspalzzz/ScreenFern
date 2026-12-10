"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { CameraLook } from "@/lib/export/camera-look";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { formatTime } from "./format";
import { UNREADABLE, useSourceUrl } from "./useSourceUrl";
import { CameraOnVideo, VideoFrame, type FrameSize } from "./VideoFrame";

/** The camera may run this far from the screen before it is pulled back into step. */
const MAX_DRIFT_SECONDS = 0.15;
/** How often the time bar moves; more often only tires slow computers. */
const REDRAW_SECONDS = 0.1;
const SEEK_STEP_SECONDS = 5;
const FIND_LENGTH_TIMEOUT_MS = 5000;

interface PlayerProps {
  manifest: RecordingManifest;
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
  locked: boolean;
}

/** Plays a recording with its camera on top, looking as the MP4 will. */
export function Player({ manifest, look, onLookChange, locked }: PlayerProps) {
  const screen = manifest.sources.find((s) => s.kind === "screen");
  const camera = manifest.sources.find((s) => s.kind === "camera");
  const screenUrl = useSourceUrl(manifest.id, screen?.fileName);
  const cameraUrl = useSourceUrl(manifest.id, camera?.fileName);
  const delay = screen && camera ? (camera.startOffsetMs - screen.startOffsetMs) / 1000 : 0;

  const wrapper = useRef<HTMLDivElement>(null);
  const screenVideo = useRef<HTMLVideoElement>(null);
  const cameraVideo = useRef<HTMLVideoElement>(null);
  const [size, setSize] = useState<FrameSize>({ width: 1920, height: 1080 });
  const playWhenReady = useRef(false);
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState((manifest.durationMs ?? 0) / 1000);

  /** Puts the camera at the same moment as the screen. */
  const syncCamera = useCallback(() => {
    const [main, face] = [screenVideo.current, cameraVideo.current];
    if (!main || !face || face.readyState === 0) return;
    const end = Number.isFinite(face.duration) ? face.duration : Infinity;
    const target = Math.min(Math.max(0, main.currentTime - delay), end);
    if (!face.seeking && Math.abs(face.currentTime - target) > MAX_DRIFT_SECONDS) face.currentTime = target;
    const shouldPlay = !main.paused && !main.seeking && main.currentTime >= delay && target < end;
    if (shouldPlay && face.paused) face.play().catch(() => {});
    else if (!shouldPlay && !face.paused) face.pause();
  }, [delay]);

  // Follow the video smoothly while it plays.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      const now = screenVideo.current?.currentTime ?? 0;
      setTime((shown) => (Math.abs(now - shown) >= REDRAW_SECONDS ? now : shown));
      syncCamera();
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [playing, syncCamera]);

  const play = () => screenVideo.current?.play().catch((error: unknown) => console.warn("Playback did not start", error));

  const onScreenReady = async (video: HTMLVideoElement) => {
    if (video.videoWidth > 0) setSize({ width: video.videoWidth, height: video.videoHeight });
    await findLength(video);
    if (Number.isFinite(video.duration)) setLength(video.duration);
    setReady(true);
    if (playWhenReady.current) play();
  };

  const toggle = () => {
    const video = screenVideo.current;
    // Pressed before the video has loaded: remember it, rather than ignore it.
    if (!video || !ready) playWhenReady.current = !playWhenReady.current;
    else if (video.paused) play();
    else video.pause();
  };
  const seek = (seconds: number) => {
    if (!screenVideo.current) return;
    screenVideo.current.currentTime = seconds;
    setTime(seconds);
  };
  const toggleFullscreen = () => {
    const change = document.fullscreenElement ? document.exitFullscreen() : wrapper.current?.requestFullscreen();
    change?.catch((error: unknown) => console.warn("Full screen is not available", error));
  };

  if (broken || screenUrl === UNREADABLE) {
    return (
      <p role="alert" className="grid aspect-video place-items-center border-2 border-ink bg-surface p-4">
        This recording couldn&apos;t be played.
      </p>
    );
  }
  return (
    <div ref={wrapper} className="on-fern flex flex-col border-2 border-ink bg-ink text-white">
      <VideoFrame size={size} className="aspect-video max-h-[max(220px,calc(100vh-335px))] w-full [:fullscreen>&]:max-h-none [:fullscreen>&]:aspect-auto [:fullscreen>&]:flex-1">
        {screenUrl && (
          <video
            ref={screenVideo}
            src={screenUrl}
            aria-label="Your recording"
            className={`size-full cursor-pointer object-contain transition-opacity duration-300 ${ready ? "" : "opacity-0"}`}
            muted={muted}
            playsInline
            onLoadedMetadata={(event) => void onScreenReady(event.currentTarget)}
            onError={() => setBroken(true)}
            onClick={toggle}
            onPlay={() => setPlaying(true)}
            onPause={() => {
              setPlaying(false);
              syncCamera();
            }}
            onSeeked={syncCamera}
          />
        )}
        {ready && cameraUrl && cameraUrl !== UNREADABLE && look.visible && (
          <CameraOnVideo look={look} onLookChange={onLookChange} size={size} locked={locked}>
            <video
              ref={cameraVideo}
              src={cameraUrl}
              aria-label="Your camera"
              className="size-full object-cover"
              muted
              playsInline
              onLoadedMetadata={(event) => void findLength(event.currentTarget).then(syncCamera)}
            />
          </CameraOnVideo>
        )}
        {!ready && <p role="status" className="absolute inset-0 grid place-items-center">Loading…</p>}
        {ready && !playing && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto grid size-18 place-items-center rounded-full bg-fern">
            <PlayIcon className="size-8 translate-x-0.5" />
          </span>
        )}
      </VideoFrame>

      <div className="flex items-center gap-1 px-2">
        <IconButton label={playing ? "Pause" : "Play"} onClick={toggle}>
          {playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M6 3l15 9-15 9z" />}
        </IconButton>
        <input
          type="range"
          aria-label="Place in the recording"
          aria-valuetext={`${formatTime(time)} of ${formatTime(length)}`}
          className="h-11 min-w-0 flex-1 accent-white"
          min={0}
          max={length || 1}
          step={0.1}
          value={Math.min(time, length || 1)}
          onChange={(event) => seek(event.target.valueAsNumber)}
          onKeyDown={(event) => {
            const step = { ArrowRight: SEEK_STEP_SECONDS, ArrowLeft: -SEEK_STEP_SECONDS }[event.key];
            if (!step) return;
            event.preventDefault();
            seek(Math.min(length, Math.max(0, time + step)));
          }}
        />
        <span className="px-2 text-sm whitespace-nowrap tabular-nums">
          {formatTime(time)} / {formatTime(length)}
        </span>
        <IconButton label={muted ? "Turn sound on" : "Turn sound off"} onClick={() => setMuted(!muted)}>
          <path d="M3 9v6h4l6 5V4L7 9z" />
          {muted ? <path d="M16 9l6 6m0-6l-6 6" stroke="currentColor" strokeWidth="2" /> : <path d="M16 8a5 5 0 010 8" fill="none" stroke="currentColor" strokeWidth="2" />}
        </IconButton>
        <IconButton label="Full screen" onClick={toggleFullscreen}>
          <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" strokeWidth="2" />
        </IconButton>
      </div>
    </div>
  );
}

function PlayIcon({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M6 3l15 9-15 9z" />
    </svg>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} className="grid size-11 shrink-0 place-items-center hover:bg-white/15" onClick={onClick}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-5">
        {children}
      </svg>
    </button>
  );
}

/** Browsers write no length into a WebM. Jumping to the end makes the player work it out. */
async function findLength(video: HTMLVideoElement): Promise<void> {
  if (Number.isFinite(video.duration)) return;
  await new Promise<void>((resolve) => {
    const check = () => Number.isFinite(video.duration) && resolve();
    video.addEventListener("durationchange", check);
    setTimeout(resolve, FIND_LENGTH_TIMEOUT_MS);
    video.currentTime = Number.MAX_SAFE_INTEGER;
  });
  await new Promise<void>((resolve) => {
    video.addEventListener("seeked", () => resolve(), { once: true });
    setTimeout(resolve, FIND_LENGTH_TIMEOUT_MS);
    video.currentTime = 0;
  });
}
