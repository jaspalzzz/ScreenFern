"use client";

import type { ReactNode } from "react";
import { CAMERA_BORDERS, CAMERA_SHAPES, CORNERS, MAX_SIZE, MIN_SIZE, type CameraBorder, type CameraLook, type CameraShape } from "@/lib/export/camera-look";

interface OptionsProps {
  look: CameraLook;
  onLookChange: (look: CameraLook) => void;
}

const ICON_SIDE = 18;

/** Takes the colour of the text around it, so it works on green and on white. */
export function ShapePicker({ look, onLookChange }: OptionsProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold">Camera shape</legend>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(CAMERA_SHAPES) as CameraShape[]).map((shape) => {
          const { label, aspect, rounding } = CAMERA_SHAPES[shape];
          const icon = { width: aspect >= 1 ? ICON_SIDE * aspect : ICON_SIDE, height: aspect >= 1 ? ICON_SIDE : ICON_SIDE / aspect, borderRadius: ICON_SIDE * rounding };
          return (
            <Choice key={shape} name="shape" checked={look.shape === shape} onChoose={() => onLookChange({ ...look, shape })}>
              <span aria-hidden="true" className="grid h-6 place-items-center">
                <span className="block bg-current" style={icon} />
              </span>
              {label}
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
    <section aria-labelledby="camera-options" className="border-2 border-t-0 border-ink px-5 py-4">
      <fieldset disabled={locked} className={`min-w-0 transition-opacity ${locked ? "opacity-50" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <h2 id="camera-options" className="text-lg font-bold">
          Your camera
        </h2>
        <Switch label="Show camera" checked={look.visible} onChange={(visible) => set({ visible })} />
      </div>
      {look.visible && (
        <div className="mt-3 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <ShapePicker look={look} onLookChange={onLookChange} />
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Position</legend>
            <div className="flex flex-wrap gap-2">
              {CORNERS.map(({ label, centerX, centerY }) => (
                <Choice key={label} name="corner" checked={look.centerX === centerX && look.centerY === centerY} onChoose={() => set({ centerX, centerY })}>
                  <span aria-hidden="true" className="relative block h-5 w-8 border-2 border-current">
                    <span className="absolute size-2 bg-current" style={{ left: centerX ? undefined : 0, right: centerX ? 0 : undefined, top: centerY ? undefined : 0, bottom: centerY ? 0 : undefined }} />
                  </span>
                  <span className="sr-only">{label}</span>
                </Choice>
              ))}
            </div>
            <p className="mt-1.5 text-sm text-muted">Or drag it on the video.</p>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Border</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(CAMERA_BORDERS) as CameraBorder[]).map((border) => {
                const { label, color } = CAMERA_BORDERS[border];
                return (
                  <Choice key={border} name="border" checked={look.border === border} onChoose={() => set({ border })}>
                    <span aria-hidden="true" className="block size-5 rounded-full border border-muted" style={{ background: color ?? "linear-gradient(135deg, #fff 46%, #4a4a4a 46% 54%, #fff 54%)" }} />
                    <span className="sr-only">{label} border</span>
                  </Choice>
                );
              })}
            </div>
          </fieldset>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Size</span>
            <input
              type="range"
              className="h-11 w-full accent-fern"
              min={MIN_SIZE}
              max={MAX_SIZE}
              step={0.01}
              value={look.size}
              aria-valuetext={`${Math.round((100 * (look.size - MIN_SIZE)) / (MAX_SIZE - MIN_SIZE))}%`}
              onChange={(event) => set({ size: event.target.valueAsNumber })}
            />
          </label>
          <div className="self-end">
            <Switch label="Mirror" checked={look.mirror} onChange={(mirror) => set({ mirror })} />
          </div>
        </div>
      )}
      </fieldset>
      {locked && <p className="mt-3 text-sm">You can change this again when the MP4 is ready.</p>}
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

function Choice({ name, checked, onChoose, children }: { name: string; checked: boolean; onChoose: () => void; children: ReactNode }) {
  return (
    <label className="has-focus-visible:outline-3 has-focus-visible:outline-offset-2 relative">
      <input type="radio" name={name} className="peer absolute inset-0 opacity-0" checked={checked} onChange={onChoose} />
      <span className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 rounded-[10px] border-2 border-current/60 px-2.5 py-1.5 text-[13px] leading-none font-semibold transition-colors peer-checked:border-current hover:border-current">
        {children}
      </span>
    </label>
  );
}
