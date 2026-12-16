"use client";

import { useEffect, useRef, useState } from "react";
import type { SessionOptions } from "@/lib/capture/session";
import type { CameraLook } from "@/lib/export/camera-look";
import { CameraBubblePreview, ShapePicker } from "./CameraOptions";
import { LowSpace } from "./LowSpace";
import { PROBLEM_TEXT } from "./messages";
import { Notice } from "./Notice";
import type { useRecorder } from "./useRecorder";
import type { useSources } from "./useSources";

const CHOOSE = "Choose what to share in your browser's window";

const SOURCES = [
  { key: "microphone", label: "Microphone", what: "Your voice", icon: "M9 4h6v10H9zM5 11a7 7 0 0014 0M12 18v3" },
  { key: "computerSound", label: "Computer sound", what: "Tab videos & calls", icon: "M3 9v6h4l6 5V4L7 9zM16 8a5 5 0 010 8M18.5 5a9 9 0 010 14" },
  { key: "camera", label: "Camera", what: "Your face bubble", icon: "M3 6h12v12H3zM15 11l6-4v10l-6-4z" },
] as const satisfies { key: keyof SessionOptions; label: string; what: string; icon: string }[];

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
  const [showCameraPreview, setShowCameraPreview] = useState(true);

  useEffect(() => {
    if (idle && !wasIdle.current && document.activeElement === document.body) startButton.current?.focus();
    wasIdle.current = idle;
  }, [idle]);

  if (support && !support.screen) return <NotThisDevice />;
  if (support && !(support.record && support.storage)) return <Notice>{PROBLEM_TEXT["cannot-record"]}</Notice>;

  const unavailable = (key: keyof SessionOptions) => key === "computerSound" && support?.computerSound === false;

  const activeSummary = [
    "Screen",
    ...(options.microphone ? ["Mic"] : []),
    ...(options.computerSound ? ["Computer sound"] : []),
    ...(options.camera ? ["Camera"] : []),
  ];
  const noAudio = !options.microphone && !options.computerSound;

  const handleToggle = (key: keyof SessionOptions, on: boolean) => {
    sources.set({ [key]: on });
    if (key === "camera" && on) setShowCameraPreview(true);
  };

  return (
    <>
      {phase.name === "idle" && phase.problem && <Notice>{PROBLEM_TEXT[phase.problem]}</Notice>}
      <div data-start className="on-fern stage-panel px-5 py-6 text-white short:py-4 sm:px-8 lg:px-10 lg:py-8">
        {phase.name === "no-sound" ? (
          <div role="alert" className="md:min-h-[244px] short:min-h-0">
            <h2 className="text-xl font-bold">Your computer&apos;s sound isn&apos;t being shared</h2>
            <p className="mt-2 leading-normal">
              To include it, choose again and turn on the sound switch in your browser&apos;s sharing window. If there is no switch,
              share a single tab instead.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                autoFocus
                className="button-solid bg-white text-ink"
                onClick={() => {
                  recorder.cancel();
                  onStart();
                }}
              >
                Choose again
              </button>
              <button
                type="button"
                className="button-line"
                onClick={() => {
                  sources.set({ computerSound: false });
                  recorder.recordAnyway();
                }}
              >
                Record without it
              </button>
            </div>
          </div>
        ) : phase.name === "countdown" ? (
          <div className="md:min-h-[244px] short:min-h-0">
            <p role="status" className="text-xl font-semibold">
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
          <div className="grid items-start gap-x-10 gap-y-7 md:grid-cols-[minmax(0,1fr)_minmax(0,430px)]">
            {/* Left column: primary Start button + live recording summary */}
            <div className="flex flex-col">
              <button
                ref={startButton}
                type="button"
                disabled={!idle}
                className="button-solid button-main flex min-h-[156px] w-full items-center justify-center gap-5 text-[clamp(26px,3vw,38px)] leading-none font-extrabold [font-stretch:80%] disabled:opacity-70 max-md:min-h-[96px] short:min-h-[84px]"
                onClick={onStart}
              >
                <span aria-hidden="true" className="rec-dot-pulse size-6 shrink-0 rounded-full bg-record ring-4 ring-record/20" />
                Start recording
              </button>
              <p role="status" className="sr-only">
                {phase.name === "starting" ? "Starting" : phase.name === "choosing" ? CHOOSE : ""}
              </p>

              {/* Live summary so users always know what audio/camera is included BEFORE pressing Start */}
              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold uppercase tracking-[0.06em] text-white/75">Included:</span>
                {activeSummary.map((item) => (
                  <span key={item} className="inline-flex items-center gap-1 rounded-full bg-white/18 px-2.5 py-1 font-bold text-white">
                    <span aria-hidden="true" className="text-[#9ef0c0]">✓</span>
                    {item}
                  </span>
                ))}
                {noAudio && (
                  <span className="rounded-full border border-white/40 bg-black/25 px-2.5 py-1 font-semibold text-white/90">
                    Muted (turn on Mic or Computer sound →)
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-white/90">
                <p aria-hidden={!idle} className="leading-normal font-medium">
                  {idle ? "Next, pick a tab, a window or your whole screen." : phase.name === "starting" ? "Starting" : CHOOSE}
                </p>
                <span className="rounded-full bg-black/20 px-2.5 py-0.5 text-xs font-semibold text-white/90">Up to 1080p · 30 fps</span>
              </div>

              {/* Inside the green stage: show Camera Bubble Preview when Camera is on, otherwise the compact 3-step guide */}
              {idle && options.camera && showCameraPreview ? (
                <CameraBubblePreview look={look} onHide={() => setShowCameraPreview(false)} />
              ) : (
                <div className="mt-4 rounded-xl border border-white/15 bg-black/15 px-4 py-3 text-xs text-white/90 max-md:hidden short:hidden">
                  <p className="leading-relaxed text-white/90">
                    Record your screen, voice and camera in one click, then trim and download a clean MP4 — no app install, no account.
                  </p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-white/15 pt-2.5">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-white/15 text-[11px] font-extrabold">1</span>
                      <span>Pick screen</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-semibold">
                      <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-white/15 text-[11px] font-extrabold">2</span>
                      <span>Saves every 1s</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-semibold">
                      <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-white/15 text-[11px] font-extrabold">3</span>
                      <span>Trim &amp; MP4</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right column: unmistakably interactive settings card + camera options directly under Camera */}
            <fieldset disabled={!idle} className="min-w-0 rounded-2xl border border-white/20 bg-black/15 p-4 disabled:opacity-60">
              <div className="mb-3 flex items-center justify-between gap-2">
                <legend className="text-sm font-extrabold uppercase tracking-[0.07em] text-white">Recording settings</legend>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white/95">Tap to toggle</span>
              </div>
              <div className="grid gap-2.5">
                {SOURCES.map(({ key, label, what, icon }) => (
                  <div key={key}>
                    <SourceSwitch
                      label={label}
                      what={what}
                      icon={icon}
                      on={options[key]}
                      unavailable={unavailable(key)}
                      onChange={(on) => handleToggle(key, on)}
                    />
                    {/* Single clean Face bubble shape picker directly beneath Camera */}
                    {key === "camera" && idle && options.camera && (
                      <div className="rise-in mt-2.5 rounded-xl border border-white/25 bg-black/20 p-3">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-white/85">Face bubble shape</span>
                          {!showCameraPreview && (
                            <button
                              type="button"
                              onClick={() => setShowCameraPreview(true)}
                              className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-bold text-white transition-colors hover:bg-white/25"
                            >
                              Show preview
                            </button>
                          )}
                        </div>
                        <ShapePicker look={look} onLookChange={onLookChange} tone="fern" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </fieldset>
          </div>
        )}
        {support && <LowSpace changes={savedChanges} />}
      </div>
    </>
  );
}

interface SourceSwitchProps {
  label: string;
  /** What it adds to the recording. */
  what: string;
  icon: string;
  on: boolean;
  unavailable: boolean;
  onChange: (on: boolean) => void;
}

function SourceSwitch({ label, what, icon, on, unavailable, onChange }: SourceSwitchProps) {
  const active = on && !unavailable;
  return (
    <label
      className={`relative flex min-h-[60px] items-center gap-3 max-sm:gap-2.5 max-sm:px-3 rounded-xl border-2 px-3.5 py-2.5 leading-tight transition-all has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white short:min-h-12 short:py-1.5 ${
        unavailable
          ? "border-dashed border-white/35 bg-white/5 text-white/75"
          : active
            ? "border-white bg-white text-ink shadow-md"
            : "border-white/30 bg-black/20 text-white hover:border-white/70 hover:bg-black/30"
      }`}
    >
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        aria-describedby={`add-${label.replace(" ", "-")}`}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
        checked={active}
        disabled={unavailable}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span
        aria-hidden="true"
        className={`grid size-9 shrink-0 place-items-center rounded-lg transition-colors ${
          active ? "bg-fern-soft text-fern" : "bg-white/10 text-white"
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" className="size-5">
          <path d={icon} />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-extrabold max-sm:text-sm">{label}</span>
        <span id={`add-${label.replace(" ", "-")}`} className={`mt-0.5 block text-xs ${active ? "text-muted" : "text-white/80"}`}>
          {unavailable ? "Not in this browser. Try Chrome." : what}
        </span>
      </span>
      {!unavailable && (
        <span aria-hidden="true" className="flex shrink-0 items-center gap-2">
          <span
            className={`rounded-md px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${
              active ? "bg-fern-soft text-fern-deep" : "bg-white/15 text-white/85"
            }`}
          >
            {active ? "ON" : "OFF"}
          </span>
          <span
            className={`h-6 w-11 rounded-full border-2 p-0.5 transition-colors ${
              active ? "border-fern bg-fern" : "border-white/75 bg-transparent"
            }`}
          >
            <span className={`block size-4 rounded-full bg-white transition-transform ${active ? "translate-x-5" : "translate-x-0"}`} />
          </span>
        </span>
      )}
    </label>
  );
}

function NotThisDevice() {
  const [copied, setCopied] = useState<"no" | "yes" | "failed">("no");
  const copy = () => {
    if (!navigator.clipboard?.writeText) {
      setCopied("failed");
      return;
    }
    navigator.clipboard.writeText(window.location.href).then(
      () => setCopied("yes"),
      () => setCopied("failed"),
    );
  };
  return (
    <div className="on-fern stage-panel px-5 py-6 text-white sm:px-8">
      <h2 className="text-xl font-bold">Recording needs a computer</h2>
      <p className="mt-2 mb-4 text-[15px] leading-normal text-white/90">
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
