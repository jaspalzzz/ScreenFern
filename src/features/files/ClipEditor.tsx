"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { NO_TRIM, isTrimmed, keptPart, withEnd, withStart, type Trim } from "@/lib/export/trim";
import { formatBytes, formatExact } from "@/features/recorder/format";
import { Player } from "@/features/recorder/Player";
import { VIDEO_FILES, type Clip } from "./ClipTool";
import { ChooseButton } from "./FilePicker";
import { TimeField } from "./TimeField";
import { useFileUrl } from "./useFileUrl";

interface ClipEditorProps {
  file: File;
  locked: boolean;
  firstTrim?: (length: number) => Trim;
  onBusy: (busy: boolean) => void;
  onBroken: () => void;
  onChoose: (files: File[]) => void;
  /** More choices, shown under the video. */
  settings?: (locked: boolean) => ReactNode;
  children: (clip: Clip) => ReactNode;
}

export function ClipEditor({ file, locked, firstTrim, onBusy, onBroken, onChoose, settings, children }: ClipEditorProps) {
  const url = useFileUrl(file);
  const [trim, setTrim] = useState<Trim>(NO_TRIM);
  const [length, setLength] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  const measured = useRef(false);
  const onLength = (seconds: number) => {
    setLength(seconds);
    if (firstTrim && !measured.current) setTrim(firstTrim(seconds));
    measured.current = true;
  };
  const { start, end } = keptPart(trim, length);
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-8">
        <Player noun="video" url={url} trim={trim} onTrimChange={setTrim} locked={locked} onLength={onLength} onBroken={onBroken} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <TimeField label="Start at" seconds={start} disabled={locked || length === 0} onChange={(to) => setTrim(withStart(trim, to, length))} />
          <TimeField label="End at" seconds={end} disabled={locked || length === 0} onChange={(to) => setTrim(withEnd(trim, to, length))} />
        </div>
        <p className="mt-2 text-sm leading-normal text-muted">
          {isTrimmed(trim) ? `The part you keep is ${formatExact(end - start)} long.` : length > 0 && "Drag the white handles under the video, or type the times."}
        </p>
        {settings?.(locked)}
      </div>
      <div className="min-w-0 lg:col-span-4">
        <h2 ref={heading} tabIndex={-1} className="truncate text-lg font-bold outline-none" title={file.name}>
          {file.name}
        </h2>
        <p className="mb-4 text-sm text-muted">
          {formatBytes(file.size)}
          {length > 0 && ` · ${formatExact(length)} long`}
        </p>
        {children({ file, trim, length, locked, onBusy })}
        <ChooseButton
          className="mt-3 min-h-11 font-semibold underline underline-offset-4 disabled:opacity-50"
          label="Video"
          accept={VIDEO_FILES}
          disabled={locked}
          onFiles={onChoose}
        >
          Choose another video
        </ChooseButton>
      </div>
    </div>
  );
}
