"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChooseButton, FileDrop, useDroppedFiles } from "@/features/files/FilePicker";
import { ConvertPicture } from "@/features/files/pictures";
import { useFileTools } from "@/features/files/useFileTools";
import { Notice } from "@/features/recorder/Notice";
import { Promises } from "@/features/recorder/Promises";
import { useLeaveWarning } from "@/features/site/useLeaveWarning";
import { ConversionRow } from "./ConversionRow";
import { isWebm } from "./webm";

const WEBM_FILES = ".webm,video/webm";

interface Item {
  id: number;
  file: File;
  /** Made, or given up on. */
  finished: boolean;
  /** Download it without being asked again: only for a video chosen by itself. */
  downloadNow: boolean;
}

/** Turns WebM videos into MP4s, one after another. */
export function WebmConverter() {
  const { mp4: usable } = useFileTools();
  const [items, setItems] = useState<Item[]>([]);
  const [refused, setRefused] = useState<string[]>([]);
  const nextId = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const started = items.length > 0;

  const add = useCallback((files: File[]) => {
    const good = files.filter(isWebm);
    setRefused(files.filter((file) => !isWebm(file)).map(({ name }) => name));
    const added = good.map((file) => ({ id: nextId.current++, file, finished: false, downloadNow: files.length === 1 }));
    setItems((before) => [...before, ...added]);
  }, []);
  const finish = useCallback((id: number) => {
    setItems((before) => before.map((item) => (item.id === id ? { ...item, finished: true } : item)));
  }, []);
  const remove = (id: number) => {
    setItems((before) => before.filter((item) => item.id !== id));
    heading.current?.focus();
  };
  const over = useDroppedFiles(add, !usable);

  const picker = useRef<HTMLDivElement>(null);
  const wasStarted = useRef(false);
  useEffect(() => {
    if (started) heading.current?.focus({ preventScroll: true });
    else if (wasStarted.current) picker.current?.querySelector("button")?.focus();
    wasStarted.current = started;
  }, [started]);

  // One at a time: making two at once would be no faster, and could be too much for a small computer.
  const current = items.find(({ finished }) => !finished)?.id;
  const left = items.filter(({ finished }) => !finished).length;
  useLeaveWarning(left > 0);
  return (
    <>
      <div className="mt-6 mb-5 max-md:mt-4 max-md:mb-3 short:my-3">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-fern-border bg-fern-soft px-3 py-1 text-xs font-bold text-fern-deep max-md:hidden short:hidden">
          <span aria-hidden="true" className="size-2 rounded-full bg-fern" />
          100% In-Browser · Batch Convert · Nothing Uploaded
        </p>
        <h1 className="headline text-[length:min(5vw,64px)] leading-[0.95] tracking-[-0.015em] max-md:text-[length:min(9.6vw,54px)]">
          WebM to MP4 converter. <br className="md:hidden" />
          No upload.
        </h1>
      </div>
      {refused.length > 0 && (
        <Notice>
          {refused.length === 1 ? `${refused[0]} isn't a WebM video` : `${refused.length} of those files aren't WebM videos`}. This page only converts WebM.
        </Notice>
      )}
      {!usable ? (
        <Notice>This browser can&apos;t make an MP4. Try the latest Chrome or Firefox.</Notice>
      ) : !started ? (
        <div ref={picker}>
          <FileDrop picture={<ConvertPicture />} over={over} hint="Or drop some anywhere on this page." label="WebM videos" accept={WEBM_FILES} multiple onFiles={add}>
            Choose WebM videos
          </FileDrop>
        </div>
      ) : (
        <section aria-labelledby="videos" className={`on-fern stage-panel p-5 text-white sm:p-8 ${over ? "opacity-85" : ""}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h2 ref={heading} tabIndex={-1} id="videos" className="text-xl font-bold outline-none">
              Your {items.length === 1 ? "video" : `${items.length} videos`}
            </h2>
            <ChooseButton className="button-line py-2" label="WebM videos" accept={WEBM_FILES} multiple onFiles={add}>
              Add more
            </ChooseButton>
          </div>
          <ul>
            {items.map(({ id, file, finished, downloadNow }) => (
              <ConversionRow key={id} id={id} file={file} go={finished || id === current} downloadNow={downloadNow} onFinished={finish} onRemove={() => remove(id)} />
            ))}
          </ul>
          <p role="status" className="sr-only">
            {left === 0 && "All done"}
          </p>
        </section>
      )}
      <Promises />
    </>
  );
}
