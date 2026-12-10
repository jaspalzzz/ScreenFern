"use client";

import { useEffect, useRef, useState } from "react";
import type { SessionOptions } from "@/lib/capture/session";
import { detectSupport, type CaptureSupport } from "@/lib/capture/support";
import type { CameraLook } from "@/lib/export/camera-look";
import { freeSpace } from "@/lib/storage/recordings";
import { ShapePicker } from "./CameraOptions";
import { formatBytes, formatTime } from "./format";
import { PROBLEM_TEXT } from "./messages";
import { Notice } from "./Notice";
import type { useRecorder } from "./useRecorder";
import { useStored } from "./useStored";

/** Making the MP4 needs as much room again as the recording, so only half the free space can hold a recording. */
const SHARE_FOR_RECORDING = 0.5;
/** Below this, warn before recording: about 25 minutes at the usual quality. */
const LOW_SPACE_BYTES = 1e9;

const SOURCES = [
  { key: "microphone", label: "Microphone" },
  { key: "computerSound", label: "Computer sound" },
  { key: "camera", label: "Camera" },
] as const satisfies { key: keyof SessionOptions; label: string }[];

interface StartPanelProps {
  recorder: ReturnType<typeof useRecorder>;
  /** Changes whenever a saved recording is deleted. */
  savedChanges: number;
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
}

const DEFAULT_SOURCES: SessionOptions = { microphone: true, computerSound: true, camera: false };

function readSources(value: unknown): SessionOptions | null {
  if (typeof value !== "object" || value === null) return null;
  const { microphone, computerSound, camera } = value as Partial<SessionOptions>;
  return typeof microphone === "boolean" && typeof computerSound === "boolean" && typeof camera === "boolean"
    ? { microphone, computerSound, camera }
    : null;
}

export function StartPanel({ recorder, savedChanges, look, onLookChange }: StartPanelProps) {
  const { phase } = recorder;
  const [support, setSupport] = useState<CaptureSupport | null>(null);
  const [space, setSpace] = useState<number | null>(null);
  const [wanted, setWanted] = useStored("screenfern-sources", DEFAULT_SOURCES, readSources);

  useEffect(() => {
    let current = true;
    detectSupport()
      .then((found) => current && setSupport(found))
      .catch((error: unknown) => console.error("Could not check what this browser supports", error));
    return () => {
      current = false;
    };
  }, []);

  const canSave = support?.storage === true;
  useEffect(() => {
    if (!canSave) return;
    let current = true;
    freeSpace()
      .then((free) => current && setSpace(free === null ? null : free * SHARE_FOR_RECORDING))
      .catch((error: unknown) => console.warn("Could not measure the free space", error));
    return () => {
      current = false;
    };
  }, [canSave, savedChanges]);

  // Cancelling removes the button that had focus, so hand it back to Start.
  const startButton = useRef<HTMLButtonElement>(null);
  const wasIdle = useRef(true);
  const idle = phase.name === "idle";
  useEffect(() => {
    if (idle && !wasIdle.current && document.activeElement === document.body) startButton.current?.focus();
    wasIdle.current = idle;
  }, [idle]);

  if (support && !support.screen) return <NotThisDevice />;
  if (support && !(support.record && support.storage)) return <Notice>{PROBLEM_TEXT["cannot-record"]}</Notice>;

  const options: SessionOptions = { ...wanted, computerSound: wanted.computerSound && support?.computerSound !== false };

  return (
    <>
      {phase.name === "idle" && phase.problem && <Notice>{PROBLEM_TEXT[phase.problem]}</Notice>}
      <div className="on-fern flex flex-col gap-5 bg-fern px-5 py-6 text-white short:gap-2 short:py-4 sm:px-8">
        {phase.name === "no-sound" ? (
          <div role="alert">
            <h2 className="text-xl font-bold">Your computer&apos;s sound isn&apos;t being shared</h2>
            <p className="mt-2 leading-normal">
              To include it, choose again and turn on the sound switch in your browser&apos;s sharing window. If there is no switch,
              share a single tab instead.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button type="button" autoFocus className="button-solid bg-white text-ink" onClick={() => {
                recorder.cancel();
                void recorder.start(options);
              }}>
                Choose again
              </button>
              <button type="button" className="button-line" onClick={recorder.recordAnyway}>
                Record without it
              </button>
            </div>
          </div>
        ) : phase.name === "countdown" ? (
          <div>
            <p role="status" className="text-sm font-semibold">
              Recording starts in {phase.seconds}
            </p>
            <p aria-hidden="true" className="text-[96px] leading-none font-bold [font-stretch:70%] tabular-nums">
              {phase.seconds}
            </p>
            <button type="button" autoFocus className="button-line mt-4" onClick={recorder.cancel}>
              Cancel
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-baseline justify-between">
              <p role="status" className="text-sm font-semibold">
                {idle ? "Ready to record" : phase.name === "starting" ? "Starting" : "Choose what to share in your browser's window"}
              </p>
              <p aria-hidden="true" className="text-5xl leading-none font-bold [font-stretch:75%] tabular-nums lg:text-6xl">
                {formatTime(0)}
              </p>
            </div>
            <fieldset disabled={!idle} className="flex flex-wrap gap-x-7 gap-y-1">
              <legend className="sr-only">What to record with the screen</legend>
              {SOURCES.map(({ key, label }) => {
                const unavailable = key === "computerSound" && support?.computerSound === false;
                return (
                  <label key={key} className="flex min-h-11 items-center gap-2.5 text-[17px] font-semibold">
                    <input
                      type="checkbox"
                      className="size-5 accent-white"
                      checked={options[key]}
                      disabled={unavailable}
                      onChange={(event) => setWanted({ ...wanted, [key]: event.target.checked })}
                    />
                    {label}
                    {unavailable && <span className="font-normal">(not in this browser)</span>}
                  </label>
                );
              })}
            </fieldset>
            <button
              ref={startButton}
              type="button"
              disabled={!idle}
              className="button-solid self-start bg-white px-7 py-4 text-[17px] text-ink disabled:opacity-70 max-sm:w-full"
              onClick={() => void recorder.start(options)}
            >
              Start recording <span aria-hidden="true">→</span>
            </button>
            {options.camera && idle && <ShapePicker look={look} onLookChange={onLookChange} />}
          </>
        )}
        {space !== null && space < LOW_SPACE_BYTES && (
          <p className="text-sm">Space is low: your browser has room for a recording of about {formatBytes(space)}. Deleting saved recordings makes more.</p>
        )}
      </div>
    </>
  );
}

function NotThisDevice() {
  const [copied, setCopied] = useState<"no" | "yes" | "failed">("no");
  const copy = () =>
    navigator.clipboard.writeText(window.location.href).then(
      () => setCopied("yes"),
      () => setCopied("failed"),
    );
  return (
    <div className="on-fern bg-fern px-5 py-6 text-white">
      <h2 className="text-xl font-bold">Recording needs a computer</h2>
      <p className="mt-2 mb-4 text-[15px] leading-normal">
        The browser on this device can&apos;t record the screen. Open ScreenFern on a laptop or desktop.
      </p>
      <button type="button" className="button-solid w-full bg-white text-ink" onClick={copy}>
        {copied === "yes" ? "Link copied" : "Copy the link"}
      </button>
      {copied === "failed" && (
        <p role="alert" className="mt-2 text-sm">
          Your browser wouldn&apos;t copy it. Copy it from the address bar instead.
        </p>
      )}
    </div>
  );
}
