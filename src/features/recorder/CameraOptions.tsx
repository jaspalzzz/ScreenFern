"use client";

import type { ReactNode } from "react";
import { CAMERA_BORDERS, CAMERA_SHAPES, CORNERS, MAX_SIZE, MIN_SIZE, type CameraBorder, type CameraLook, type CameraShape } from "@/lib/export/camera-look";

interface OptionsProps {
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
  /** High-contrast theme depending on whether the picker sits on a light card or the dark fern stage. */
  tone?: "light" | "fern";
}

/** Friendly person avatar silhouette clipped inside each camera frame shape so users immediately recognize it. */
export function AvatarShape({ shape, size = 28, active = false }: { shape: CameraShape; size?: number; active?: boolean }) {
  const { aspect, rounding } = CAMERA_SHAPES[shape];
  const width = aspect >= 1 ? Math.round(size * aspect) : size;
  const height = aspect >= 1 ? size : Math.round(size / aspect);
  const borderRadius = Math.round(size * rounding);
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-end justify-center overflow-hidden border transition-colors ${
        active ? "border-fern/40 bg-fern-soft text-fern-deep" : "border-current/25 bg-current/15 text-current"
      }`}
      style={{ width, height, borderRadius }}
    >
      <svg viewBox="0 0 32 32" className="h-[88%] w-[88%]" fill="currentColor">
        <circle cx="16" cy="11.5" r="5.2" />
        <path d="M6.5 29c1.2-5.6 5.1-8.5 9.5-8.5s8.3 2.9 9.5 8.5z" />
      </svg>
    </span>
  );
}

/** Compact dark screen mockup sitting cleanly inside the green stage to preview the chosen face bubble shape. */
export function CameraBubblePreview({ look, onHide }: { look: CameraLook; onHide: () => void }) {
  const { aspect, rounding, label } = CAMERA_SHAPES[look.shape];
  const base = 52;
  const bubbleW = aspect >= 1 ? Math.round(base * aspect) : base;
  const bubbleH = aspect >= 1 ? base : Math.round(base / aspect);
  const bubbleR = Math.round(base * rounding);

  return (
    <div className="rise-in mt-4 rounded-xl border border-white/25 bg-black/25 p-3.5 text-white">
      <div className="grid items-center gap-4 sm:grid-cols-[240px_1fr]">
        <div className="relative h-36 w-full overflow-hidden rounded-lg border border-white/20 bg-[#121614] p-2.5">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-white/30" />
            <span className="size-2 rounded-full bg-white/30" />
            <span className="size-2 rounded-full bg-white/30" />
            <span className="ml-2 h-1.5 w-20 rounded-full bg-white/15" />
          </div>
          <div className="mt-3 space-y-2">
            <div className="h-2 w-2/3 rounded-full bg-white/15" />
            <div className="h-2 w-1/2 rounded-full bg-white/10" />
          </div>
          <span className="absolute bottom-2 left-2.5 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white/75">
            Your screen
          </span>
          <div
            aria-hidden="true"
            className="absolute right-2.5 bottom-2 flex items-end justify-center overflow-hidden border-2 border-white bg-fern-soft text-fern-deep shadow-lg transition-all duration-200"
            style={{ width: bubbleW, height: bubbleH, borderRadius: bubbleR }}
          >
            <svg viewBox="0 0 32 32" className="h-[88%] w-[88%]" fill="currentColor">
              <circle cx="16" cy="11.5" r="5.2" />
              <path d="M6.5 29c1.2-5.6 5.1-8.5 9.5-8.5s8.3 2.9 9.5 8.5z" />
            </svg>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-white/95">
              Face bubble preview · <span className="text-[#9ef0c0]">{label}</span>
            </p>
            <button
              type="button"
              onClick={onHide}
              className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-bold text-white transition-colors hover:bg-white/25"
            >
              Hide
            </button>
          </div>
          <p className="text-xs leading-relaxed text-white/85">
            Pick a shape on the right to preview how your camera bubble sits over your screen. You can drag, resize, or hide it after recording.
          </p>
        </div>
      </div>
    </div>
  );
}

/** High-contrast shape picker with recognizable face avatars inside every shape. */
export function ShapePicker({ look, onLookChange, tone = "light" }: OptionsProps) {
  return (
    <fieldset className="min-w-0">
      <legend className={`mb-2 text-xs font-bold uppercase tracking-[0.07em] ${tone === "fern" ? "text-white/90" : "text-muted"}`}>
        Camera shape
      </legend>
      <div className="grid grid-cols-5 gap-1.5 max-sm:grid-cols-3">
        {(Object.keys(CAMERA_SHAPES) as CameraShape[]).map((shape) => {
          const { label } = CAMERA_SHAPES[shape];
          const selected = look.shape === shape;
          return (
            <Choice key={shape} name="shape" checked={selected} tone={tone} onChoose={() => onLookChange({ ...look, shape })}>
              <span aria-hidden="true" className="grid h-7 place-items-center">
                <AvatarShape shape={shape} size={22} active={selected} />
              </span>
              <span>{label}</span>
            </Choice>
          );
        })}
      </div>
    </fieldset>
  );
}

export function CameraOptions({ look, onLookChange, locked }: OptionsProps & { locked: boolean }) {
  const set = (change: Partial<CameraLook>) => onLookChange({ ...look, ...change });
  return (
    <section aria-labelledby="camera-options" className="ui-card mt-4 px-4 py-4">
      <fieldset disabled={locked} className={`min-w-0 transition-opacity ${locked ? "opacity-50" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-rule pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-fern">Live camera editor</p>
            <h2 id="camera-options" className="text-base font-extrabold text-ink">
              Your camera
            </h2>
          </div>
          <Switch label="Show camera" checked={look.visible} onChange={(visible) => set({ visible })} />
        </div>
        {look.visible && (
          <div className="mt-3.5 space-y-4">
            <ShapePicker look={look} onLookChange={onLookChange} tone="light" />
            <fieldset>
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <legend className="text-xs font-bold uppercase tracking-[0.07em] text-muted">Position</legend>
                <span className="text-[11px] text-muted">Or drag on video</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {CORNERS.map(({ label, centerX, centerY }) => (
                  <Choice key={label} name="corner" tone="light" checked={look.centerX === centerX && look.centerY === centerY} onChoose={() => set({ centerX, centerY })}>
                    <span aria-hidden="true" className="relative block h-4 w-7 rounded-xs border-2 border-current">
                      <span className="absolute size-1.5 bg-current" style={{ left: centerX ? undefined : 0, right: centerX ? 0 : undefined, top: centerY ? undefined : 0, bottom: centerY ? 0 : undefined }} />
                    </span>
                    <span className="sr-only">{label}</span>
                  </Choice>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-xs font-bold uppercase tracking-[0.07em] text-muted">Border</legend>
              <div className="grid grid-cols-4 gap-2">
                {(Object.keys(CAMERA_BORDERS) as CameraBorder[]).map((border) => {
                  const { label, color } = CAMERA_BORDERS[border];
                  const selected = look.border === border;
                  return (
                    <Choice key={border} name="border" tone="light" checked={selected} onChoose={() => set({ border })}>
                      <span
                        aria-hidden="true"
                        className={`block size-5 rounded-full border ${selected ? "border-white ring-2 ring-white/80" : "border-muted/60"}`}
                        style={{ background: color ?? "linear-gradient(135deg, #fff 46%, #4a4a4a 46% 54%, #fff 54%)" }}
                      />
                      <span className="sr-only">{label} border</span>
                    </Choice>
                  );
                })}
              </div>
            </fieldset>
            <div className="grid items-center gap-4 border-t border-rule pt-3 sm:grid-cols-[1fr_auto]">
              <label className="block">
                <span className="mb-1 flex items-center justify-between text-xs font-bold uppercase tracking-[0.07em] text-muted">
                  <span>Size</span>
                  <span className="tabular-nums text-ink">{Math.round((100 * (look.size - MIN_SIZE)) / (MAX_SIZE - MIN_SIZE))}%</span>
                </span>
                <input
                  type="range"
                  className="h-9 w-full accent-fern"
                  min={MIN_SIZE}
                  max={MAX_SIZE}
                  step={0.01}
                  value={look.size}
                  aria-valuetext={`${Math.round((100 * (look.size - MIN_SIZE)) / (MAX_SIZE - MIN_SIZE))}%`}
                  onChange={(event) => set({ size: event.target.valueAsNumber })}
                />
              </label>
              <Switch label="Mirror" checked={look.mirror} onChange={(mirror) => set({ mirror })} />
            </div>
          </div>
        )}
      </fieldset>
      {locked && <p className="mt-3 text-xs text-muted">You can change this again when the MP4 is ready.</p>}
    </section>
  );
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center gap-2.5 font-semibold">
      <input type="checkbox" className="size-5 accent-fern" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

function Choice({
  name,
  checked,
  tone = "light",
  onChoose,
  children,
}: {
  name: string;
  checked: boolean;
  tone?: "light" | "fern";
  onChoose: () => void;
  children: ReactNode;
}) {
  const styles =
    tone === "fern"
      ? "border-white/30 bg-black/20 text-white/85 hover:border-white/75 hover:bg-black/30 peer-checked:border-white peer-checked:bg-white peer-checked:text-fern-deep peer-checked:shadow-md"
      : "border-rule bg-surface/60 text-ink hover:border-fern/60 hover:bg-white peer-checked:border-fern peer-checked:bg-fern peer-checked:text-white peer-checked:shadow-md";

  return (
    <label className="relative block has-focus-visible:outline-3 has-focus-visible:outline-offset-2">
      <input type="radio" name={name} className="peer absolute inset-0 size-full cursor-pointer opacity-0" checked={checked} onChange={onChoose} />
      <span className={`relative flex min-h-14 min-w-11 flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-2 text-[12px] leading-none font-bold transition-all ${styles}`}>
        {children}
        {checked && (
          <span
            aria-hidden="true"
            className={`absolute top-1 right-1 z-10 grid size-4 place-items-center rounded-full shadow-xs ring-2 ${
              tone === "fern" ? "bg-fern text-white ring-white" : "bg-white text-fern ring-fern"
            }`}
          >
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="size-2.5">
              <path d="M2.5 6.2 5 8.7 9.5 3.5" />
            </svg>
          </span>
        )}
      </span>
    </label>
  );
}
