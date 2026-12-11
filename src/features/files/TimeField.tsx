"use client";

import { useState } from "react";
import { formatExact, parseTime } from "@/features/recorder/format";

interface TimeFieldProps {
  label: string;
  seconds: number;
  disabled: boolean;
  onChange: (seconds: number) => void;
}

/** A time that can be typed. Anything that isn't a time is put back as it was. */
export function TimeField({ label, seconds, disabled, onChange }: TimeFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const typed = draft === null ? null : parseTime(draft);
    setDraft(null);
    if (typed !== null) onChange(typed);
  };
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        type="text"
        autoComplete="off"
        disabled={disabled}
        className="mt-1 block min-h-11 w-full rounded-[10px] border-2 border-ink px-3 text-base font-normal tabular-nums disabled:opacity-50"
        value={draft ?? formatExact(seconds)}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
          else if (event.key === "Escape") setDraft(null);
        }}
      />
    </label>
  );
}
