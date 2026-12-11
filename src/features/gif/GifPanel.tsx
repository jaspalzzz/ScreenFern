"use client";

import { useMemo } from "react";
import type { Clip } from "@/features/files/ClipTool";
import { DownloadBox } from "@/features/files/DownloadBox";
import type { ExportChoice } from "@/features/recorder/useExport";
import { GIF_SIZES, GIF_SPEEDS, LONGEST_SECONDS, gifName, isTooLong, type GifSize, type GifSpeed } from "./settings";

const SIZE_LABELS: Record<GifSize, string> = { small: "Small", medium: "Medium", large: "Large" };
const SPEED_LABELS: Record<GifSpeed, string> = { normal: "Normal", smooth: "Smooth" };

/** Many places refuse a GIF bigger than this. */
const BIG_BYTES = 10_000_000;

export interface GifChoices {
  size: GifSize;
  speed: GifSpeed;
}

export function GifSettings({ choices: { size, speed }, locked, onChange }: { choices: GifChoices; locked: boolean; onChange: (choices: GifChoices) => void }) {
  return (
    <fieldset disabled={locked} className="mt-4 grid gap-4 disabled:opacity-50 sm:grid-cols-2">
      <legend className="sr-only">GIF settings</legend>
      <Choices name="Size" labels={SIZE_LABELS} value={size} onChange={(next) => onChange({ size: next, speed })} />
      <Choices name="Movement" labels={SPEED_LABELS} value={speed} onChange={(next) => onChange({ size, speed: next })} />
    </fieldset>
  );
}

export function GifPanel({ file, trim, length, onBusy, choices: { size, speed } }: Clip & { choices: GifChoices }) {
  const wish = useMemo<ExportChoice>(
    () => ({ look: null, trim, gif: { longSide: GIF_SIZES[size], framesPerSecond: GIF_SPEEDS[speed] } }),
    [size, speed, trim],
  );
  const notYet = length === 0 ? "Waiting to find out how long your video is." : isTooLong(trim, length) ? `A GIF can be up to ${LONGEST_SECONDS} seconds. Choose a shorter part.` : null;
  return (
    <DownloadBox
      file={file}
      wish={wish}
      fileName={gifName(file.name)}
      noun="GIF"
      button="Download GIF"
      notYet={notYet}
      onBusy={onBusy}
      finished={(gif, url) => (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- made on the device, so there is nothing to optimise */}
          <img src={url} alt="Your GIF" className="max-h-72 w-full bg-ink object-contain" />
          {gif.size > BIG_BYTES && <p className="text-sm leading-normal font-semibold">That&apos;s big for a GIF. For a smaller one, pick a smaller size or a shorter part.</p>}
        </>
      )}
    />
  );
}

interface ChoicesProps<T extends string> {
  name: string;
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}

function Choices<T extends string>({ name, labels, value, onChange }: ChoicesProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-sm font-semibold">{name}</legend>
      <div className="flex overflow-hidden rounded-[10px] border-2 border-ink">
        {(Object.keys(labels) as T[]).map((option) => (
          <label key={option} className="relative flex-1 has-focus-visible:outline-3 has-focus-visible:outline-offset-4">
            <input type="radio" name={name} className="peer absolute inset-0 size-full cursor-pointer opacity-0" checked={value === option} onChange={() => onChange(option)} />
            <span className="grid min-h-11 place-items-center px-2 text-[15px] font-semibold peer-checked:bg-ink peer-checked:text-white">{labels[option]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
