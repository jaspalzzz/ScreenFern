"use client";

import { useEffect, useRef, useState } from "react";
import type { SessionOptions } from "@/lib/capture/session";
import type { CameraLook } from "@/lib/export/camera-look";
import { freeSpace } from "@/lib/storage/recordings";
import { ShapePicker } from "./CameraOptions";
import { formatBytes } from "./format";
import { PROBLEM_TEXT } from "./messages";
import { Notice } from "./Notice";
import type { useRecorder } from "./useRecorder";
import type { useSources } from "./useSources";
import { RecordingPicture } from "./RecordingPicture";

/** Making the MP4 needs as much room again as the recording, so only half the free space can hold a recording. */
const SHARE_FOR_RECORDING = 0.5;
/** Below this, warn before recording: about 25 minutes at the usual quality. */
const LOW_SPACE_BYTES = 1e9;

const CHOOSE = "Choose what to share in your browser's window";

const SOURCES = [
  { key: "microphone", label: "Microphone" },
  { key: "computerSound", label: "Computer sound" },
  { key: "camera", label: "Camera" },
] as const satisfies { key: keyof SessionOptions; label: string }[];

interface StartPanelProps {
  recorder: ReturnType<typeof useRecorder>;
  sources: ReturnType<typeof useSources>;
  /** Changes whenever a saved recording is deleted. */
  savedChanges: number;
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
}

export function StartPanel({ recorder, sources, savedChanges, look, onLookChange }: StartPanelProps) {
  const { phase } = recorder;
  const { support, options } = sources;
  const [changing, setChanging] = useState(false);
  const [space, setSpace] = useState<number | null>(null);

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

  const unavailable = (key: keyof SessionOptions) => key === "computerSound" && support?.computerSound === false;

  return (
    <>
      {phase.name === "idle" && phase.problem && <Notice>{PROBLEM_TEXT[phase.problem]}</Notice>}
      <div className="on-fern grid items-start gap-10 bg-fern px-5 py-6 text-white short:py-4 sm:px-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-10 lg:py-8">
        <div className="min-w-0">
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
            <button
              ref={startButton}
              type="button"
              disabled={!idle}
              className="button-solid flex min-h-[124px] w-full items-center justify-center gap-5 bg-white text-[clamp(26px,3vw,38px)] leading-none font-extrabold [font-stretch:80%] text-ink disabled:opacity-70 max-sm:min-h-[92px] lg:min-h-[164px] short:min-h-[84px]"
              onClick={() => void recorder.start(options)}
            >
              <span aria-hidden="true" className="size-6 shrink-0 rounded-full bg-record ring-8 ring-record/15" />
              Start recording
            </button>
            <p role="status" className="sr-only">
              {phase.name === "starting" ? "Starting" : phase.name === "choosing" ? CHOOSE : ""}
            </p>
            {!idle ? (
              <p aria-hidden="true" className="mt-4 min-h-11 content-center font-semibold">
                {phase.name === "starting" ? "Starting" : CHOOSE}
              </p>
            ) : (
              <>
                <div className="mt-4 flex min-h-11 flex-wrap items-center gap-x-2.5">
                  {changing ? (
                    <fieldset className="mr-auto flex flex-wrap gap-x-7 gap-y-1">
                      <legend className="sr-only">What to record with the screen</legend>
                      {SOURCES.map(({ key, label }, i) => (
                        <label key={key} className="flex min-h-11 items-center gap-2.5 text-[17px] font-semibold">
                          <input
                            type="checkbox"
                            autoFocus={i === 0}
                            className="size-5 accent-white"
                            checked={options[key]}
                            disabled={unavailable(key)}
                            onChange={(event) => sources.set({ [key]: event.target.checked })}
                          />
                          {label}
                          {unavailable(key) && <span className="font-normal">(not in this browser)</span>}
                        </label>
                      ))}
                    </fieldset>
                  ) : (
                    SOURCES.map(({ key, label }) => (
                      <span key={key}>
                        {label} {options[key] ? "on" : unavailable(key) ? "not in this browser" : "off"}{" "}
                        <span aria-hidden="true">·</span>
                      </span>
                    ))
                  )}
                  <button type="button" aria-expanded={changing} className="min-h-11 font-bold underline underline-offset-4" onClick={() => setChanging(!changing)}>
                    {changing ? "Done" : "Change"}
                    <span className="sr-only">{changing ? " choosing" : ""} what to record with the screen</span>
                  </button>
                </div>
                {changing && options.camera && (
                  <div className="mt-3">
                    <ShapePicker look={look} onLookChange={onLookChange} />
                  </div>
                )}
              </>
            )}
          </>
        )}
        {space !== null && space < LOW_SPACE_BYTES && (
          <p className="text-sm">Space is low: your browser has room for a recording of about {formatBytes(space)}. Deleting saved recordings makes more.</p>
        )}
        </div>
        <RecordingPicture />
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
