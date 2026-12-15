"use client";

import { useCallback, useState, type ReactNode } from "react";
import type { Trim } from "@/lib/export/trim";
import { Notice } from "@/features/recorder/Notice";
import { useLeaveWarning } from "@/features/site/useLeaveWarning";
import { Promises } from "@/features/recorder/Promises";
import { ClipEditor } from "./ClipEditor";
import { FileDrop, useDroppedFiles } from "./FilePicker";

export const VIDEO_FILES = "video/*,.mkv";

/** The video that is open, and the part of it chosen so far. */
export interface Clip {
  file: File;
  trim: Trim;
  /** Zero until it is known. */
  length: number;
  /** Nothing can change while something is being made. */
  locked: boolean;
  onBusy: (busy: boolean) => void;
}

interface ClipToolProps {
  heading: ReactNode;
  /** A drawing of what the page does. */
  picture: ReactNode;
  /** Says why this browser cannot do it, when it can't. */
  unusable: string | null;
  /** The part to begin with. Everything, unless told otherwise. */
  firstTrim?: (length: number) => Trim;
  /** More choices, shown under the video. */
  settings?: (locked: boolean) => ReactNode;
  /** What to do with the clip. */
  children: (clip: Clip) => ReactNode;
}

/** A page that opens one video, lets part of it be chosen, and makes something from that. */
export function ClipTool({ heading, picture, unusable, firstTrim, settings, children }: ClipToolProps) {
  /** `opening` counts up, so that the same file chosen twice starts afresh. */
  const [chosen, setChosen] = useState<{ file: File; opening: number } | null>(null);
  const [failedName, setFailedName] = useState<string | null>(null);
  /** Several were dropped at once. */
  const [onlyOne, setOnlyOne] = useState(false);
  const [locked, setLocked] = useState(false);

  const open = useCallback((files: File[]) => {
    const [file] = files;
    if (!file) return;
    setOnlyOne(files.length > 1);
    setFailedName(null);
    setChosen((before) => ({ file, opening: (before?.opening ?? 0) + 1 }));
  }, []);
  const giveUp = (name: string) => {
    setFailedName(name);
    setChosen(null);
  };
  useLeaveWarning(locked);
  const over = useDroppedFiles(open, locked || unusable !== null);

  return (
    <>
      <div className="mt-6 mb-5 max-md:mt-4 max-md:mb-3 short:my-3">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-fern-border bg-fern-soft px-3 py-1 text-xs font-bold text-fern-deep max-md:hidden short:hidden">
          <span aria-hidden="true" className="size-2 rounded-full bg-fern" />
          100% In-Browser · Zero Uploads · Original File Untouched
        </p>
        <h1 className="headline text-[length:min(5vw,64px)] leading-[0.95] tracking-[-0.015em] max-md:text-[length:min(10vw,54px)] text-balance">
          {heading}
        </h1>
      </div>
      {failedName !== null && (
        <Notice>
          Your browser can&apos;t play {failedName}, so it can&apos;t be opened here. Try another video: MP4, MOV and WebM files usually work.
        </Notice>
      )}
      {onlyOne && chosen && <Notice>One video at a time. This is {chosen.file.name}.</Notice>}
      {unusable !== null ? (
        <Notice>{unusable}</Notice>
      ) : chosen ? (
        <ClipEditor
          key={chosen.opening}
          file={chosen.file}
          locked={locked}
          firstTrim={firstTrim}
          onBusy={setLocked}
          onBroken={() => giveUp(chosen.file.name)}
          onChoose={open}
          settings={settings}
        >
          {children}
        </ClipEditor>
      ) : (
        <FileDrop picture={picture} over={over} hint="Or drop one anywhere on this page." label="Video" accept={VIDEO_FILES} onFiles={open}>
          Choose a video
        </FileDrop>
      )}
      <Promises />
    </>
  );
}
