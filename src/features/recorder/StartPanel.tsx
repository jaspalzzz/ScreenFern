"use client";

import { useEffect, useRef, useState } from "react";
import type { SessionOptions } from "@/lib/capture/session";
import type { CameraLook } from "@/lib/export/camera-look";
import { ShapePicker } from "./CameraOptions";
import { LowSpace } from "./LowSpace";
import { PROBLEM_TEXT } from "./messages";
import { Notice } from "./Notice";
import type { useRecorder } from "./useRecorder";
import type { useSources } from "./useSources";
import { RecordingPicture } from "./RecordingPicture";

const CHOOSE = "Choose what to share in your browser's window";

const SOURCES = [
  { key: "microphone", label: "Microphone", icon: "M9 4h6v10H9zM5 11a7 7 0 0014 0M12 18v3" },
  { key: "computerSound", label: "Computer sound", icon: "M3 9v6h4l6 5V4L7 9zM16 8a5 5 0 010 8M18.5 5a9 9 0 010 14" },
  { key: "camera", label: "Camera", icon: "M3 6h12v12H3zM15 11l6-4v10l-6-4z" },
] as const satisfies { key: keyof SessionOptions; label: string; icon: string }[];

interface StartPanelProps {
  recorder: ReturnType<typeof useRecorder>;
  onStart: () => void;
  sources: ReturnType<typeof useSources>;
  /** Changes whenever a saved recording is deleted. */
  savedChanges: number;
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
}

export function StartPanel({ recorder, onStart, sources, savedChanges, look, onLookChange }: StartPanelProps) {
  const { phase } = recorder;
  const { support, options } = sources;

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
      <div className="on-fern grid items-start gap-10 bg-fern px-5 py-6 text-white short:py-4 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-10 lg:py-8">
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
                onStart();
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
              className="button-solid flex min-h-[124px] w-full items-center justify-center gap-5 bg-white text-[clamp(26px,3vw,38px)] leading-none font-extrabold [font-stretch:80%] text-ink disabled:opacity-70 max-sm:min-h-[92px] lg:min-h-[148px] short:min-h-[84px]"
              onClick={onStart}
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
                <fieldset className="mt-4 grid gap-2 sm:grid-cols-3">
                  <legend className="sr-only">What to record with the screen</legend>
                  {SOURCES.map(({ key, label, icon }) => (
                    <SourceSwitch
                      key={key}
                      label={label}
                      icon={icon}
                      on={options[key]}
                      unavailable={unavailable(key)}
                      onChange={(on) => sources.set({ [key]: on })}
                    />
                  ))}
                </fieldset>
                {options.camera && (
                  <div className="mt-3">
                    <ShapePicker look={look} onLookChange={onLookChange} />
                  </div>
                )}
              </>
            )}
          </>
        )}
        {support && <LowSpace changes={savedChanges} />}
        </div>
        <RecordingPicture />
      </div>
    </>
  );
}

interface SourceSwitchProps {
  label: string;
  icon: string;
  on: boolean;
  unavailable: boolean;
  onChange: (on: boolean) => void;
}

function SourceSwitch({ label, icon, on, unavailable, onChange }: SourceSwitchProps) {
  return (
    <label
      className={`relative flex min-h-12 items-center gap-2 border-2 px-2.5 py-1.5 leading-tight transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white ${
        on ? "border-white" : "border-white/70"
      }`}
    >
      <input
        type="checkbox"
        aria-label={label}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
        checked={on}
        disabled={unavailable}
        onChange={(event) => onChange(event.target.checked)}
      />
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="size-5 shrink-0">
        <path d={icon} />
      </svg>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm">{unavailable ? "Not in this browser" : on ? "On" : "Off"}</span>
      </span>
      {!unavailable && (
        <span aria-hidden="true" className={`size-6 shrink-0 border-2 border-white ${on ? "bg-white text-fern" : ""}`}>
          {on && (
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" className="size-full">
              <path d="M3 10l5 5 9-10" />
            </svg>
          )}
        </span>
      )}
    </label>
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
