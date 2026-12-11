"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { CameraLook } from "@/lib/export/camera-look";
import { NO_TRIM, isTrimmed, keptPart, withEnd, withStart, type Trim } from "@/lib/export/trim";
import { formatExact, formatTime } from "./format";
import { Timeline } from "./Timeline";
import { UNREADABLE } from "./useSourceUrl";
import { CameraOnVideo, VideoFrame, type FrameSize } from "./VideoFrame";

/** The camera may run this far from the screen before it is pulled back into step. */
const MAX_DRIFT_SECONDS = 0.15;
/** How often the time bar moves; more often only tires slow computers. */
const REDRAW_SECONDS = 0.1;
/** Pressing Play this close to the end starts again. */
const AT_END_SECONDS = 0.1;
const FIND_LENGTH_TIMEOUT_MS = 5000;

const TEXT_BUTTON = "min-h-11 font-semibold underline underline-offset-4 disabled:opacity-50";

/** A camera video, played on top of the main one. */
export interface PlayerCamera {
  url: string | null;
  /** How much later than the main video it started; negative when it started first. */
  delaySeconds: number;
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
}

interface PlayerProps {
  /** What to call the thing being played. */
  noun: "recording" | "video";
  /** Null while it is being read. */
  url: string | null;
  /** How long it is, when that is known beforehand. */
  seconds?: number;
  camera?: PlayerCamera;
  trim: Trim;
  onTrimChange: (trim: Trim) => void;
  locked: boolean;
  /** Told its length as soon as the browser works it out. */
  onLength?: (seconds: number) => void;
  /** Told when this browser cannot show it. */
  onBroken?: () => void;
}

/** Plays a video, with its camera on top if it has one, looking as the MP4 will. */
export function Player({ noun, url, seconds = 0, camera, trim, onTrimChange, locked, onLength, onBroken }: PlayerProps) {
  const delay = camera?.delaySeconds ?? 0;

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
  const [length, setLength] = useState(seconds);

  const learnLength = (found: number) => {
    setLength(found);
    onLength?.(found);
  };
  const giveUp = () => {
    setBroken(true);
    onBroken?.();
  };


  const { start, end } = keptPart(trim, length);
  /** Some videos, such as recovered recordings, never reveal how long they are. They still play, but cannot be trimmed. */
  const lengthKnown = length > 0;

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
      const video = screenVideo.current;
      const now = video?.currentTime ?? 0;
      if (video && lengthKnown && trim.end !== null && now >= end) video.pause();
      setTime((shown) => (Math.abs(now - shown) >= REDRAW_SECONDS ? now : shown));
      syncCamera();
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [end, lengthKnown, playing, syncCamera, trim.end]);

  const play = () => {
    const video = screenVideo.current;
    if (!video) return;
    // Play only ever covers the part that is kept.
    if (lengthKnown && (video.currentTime < start || video.currentTime >= end - AT_END_SECONDS)) seek(start);
    video.play().catch((error: unknown) => console.warn("Playback did not start", error));
  };
  const trimTo = (next: Trim) => {
    screenVideo.current?.pause();
    onTrimChange(next);
  };

  const onScreenReady = async (video: HTMLVideoElement) => {
    // Sound alone, or a kind of picture this browser cannot show.
    if (video.videoWidth === 0) return giveUp();
    setSize({ width: video.videoWidth, height: video.videoHeight });
    await findLength(video);
    if (Number.isFinite(video.duration)) learnLength(video.duration);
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

  if (broken || url === UNREADABLE) {
    return (
      <p role="alert" className="grid aspect-video place-items-center border-2 border-ink bg-surface p-4">
        This {noun} couldn&apos;t be played.
      </p>
    );
  }
  return (
    <div ref={wrapper} data-player className="on-fern flex flex-col border-2 border-ink bg-ink text-white">
      <VideoFrame size={size} className="aspect-video max-h-[max(220px,calc(100vh-383px))] w-full [:fullscreen>&]:max-h-none [:fullscreen>&]:aspect-auto [:fullscreen>&]:flex-1">
        {url && (
          <video
            ref={screenVideo}
            src={url}
            aria-label={`Your ${noun}`}
            className={`size-full cursor-pointer object-contain transition-opacity duration-300 ${ready ? "" : "opacity-0"}`}
            muted={muted}
            playsInline
            onLoadedMetadata={(event) => void onScreenReady(event.currentTarget)}
            onDurationChange={({ currentTarget: { duration } }) => Number.isFinite(duration) && learnLength(duration)}
            onError={giveUp}
            onClick={toggle}
            onPlay={() => setPlaying(true)}
            onPause={() => {
              setPlaying(false);
              syncCamera();
            }}
            onSeeked={syncCamera}
          />
        )}
        {ready && camera?.url && camera.url !== UNREADABLE && camera.look.visible && (
          <CameraOnVideo look={camera.look} onLookChange={camera.onLookChange} size={size} locked={locked}>
            <video
              ref={cameraVideo}
              src={camera.url}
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

      {lengthKnown && <Timeline noun={noun} time={time} length={length} trim={trim} locked={locked || !ready} onSeek={seek} onTrimChange={trimTo} />}
      <div className="flex flex-wrap items-center gap-x-1 px-2">
        <IconButton label={playing ? "Pause" : "Play"} onClick={toggle}>
          {playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M6 3l15 9-15 9z" />}
        </IconButton>
        <span className="px-2 text-sm whitespace-nowrap tabular-nums">
          {formatTime(time)}{lengthKnown && ` / ${formatTime(length)}`}
        </span>
        <div className="order-last flex min-h-11 flex-1 flex-wrap items-center gap-x-4 px-2 text-sm sm:order-none">
          {ready && !lengthKnown && <span>This {noun} can&apos;t be trimmed, because its length is unknown.</span>}
          {lengthKnown && (
            <>
              <button type="button" className={TEXT_BUTTON} disabled={locked || !ready || time <= start || time >= end} onClick={() => trimTo(withStart(trim, time, length))}>
                Cut before
              </button>
              <button type="button" className={TEXT_BUTTON} disabled={locked || !ready || time <= start || time >= end} onClick={() => trimTo(withEnd(trim, time, length))}>
                Cut after
              </button>
            </>
          )}
          <span role="status" className="flex items-center gap-4 empty:hidden">
            {isTrimmed(trim) && `Keeping ${formatExact(end - start)}`}
          </span>
          {isTrimmed(trim) && (
            <button type="button" className={TEXT_BUTTON} disabled={locked} onClick={(event) => {
              // This button is about to go, so hand focus to the time bar.
              event.currentTarget.closest("[data-player]")?.querySelector<HTMLInputElement>("input[type=range]")?.focus();
              trimTo(NO_TRIM);
            }}>
              Reset trim
            </button>
          )}
        </div>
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
