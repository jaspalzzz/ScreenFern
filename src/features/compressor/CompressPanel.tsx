"use client";

import { useId, useMemo, useState } from "react";
import { smallestBytes } from "@/lib/export/compress/plan";
import { isTrimmed, keptPart } from "@/lib/export/trim";
import type { Clip } from "@/features/files/ClipTool";
import { DownloadBox } from "@/features/files/DownloadBox";
import { formatBytes } from "@/features/recorder/format";
import type { ExportChoice } from "@/features/recorder/useExport";
import { MB, compressedName, parseMb, presetsFor } from "./sizes";

/** While the size typed isn't one. */
const NO_SIZE = 0;

export function CompressPanel({ file, trim, length, locked, onBusy }: Clip) {
  // Offered for the whole video, so the choices don't shift while the ends are dragged.
  const presets = presetsFor(file.size, length > 0 ? smallestBytes(length) : 0);
  // null until a size is typed or picked: the first offer is used, once the video's length is known.
  const [chosen, setTyped] = useState<string | null>(null);
  const typed = chosen ?? presets[0]?.mb ?? "";
  const target = parseMb(typed) ?? NO_SIZE;
  const wish = useMemo<ExportChoice>(() => ({ look: null, trim, targetBytes: target }), [target, trim]);

  const { start, end } = keptPart(trim, length);
  const smallest = smallestBytes(end - start);
  const notYet =
    length === 0
      ? "Waiting to find out how long your video is."
      : target === NO_SIZE
        ? chosen === null && presets.length === 0 && smallestBytes(length) >= file.size
          ? `At ${formatBytes(file.size)}, your video is already about as small as it can get.`
          : "Type the size you want, in MB."
        : target >= file.size
          ? `Your video is already ${formatBytes(file.size)}. Choose a smaller size.`
          : target < smallest
            ? `That's too small for a video this long. Try ${Math.ceil((10 * smallest) / MB) / 10} MB or more, or a shorter part.`
            : null;
  const unit = useId();
  const problem = useId();

  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <div className="ui-card mb-4 p-4">
        <label className="block text-sm font-bold text-ink">
          Make it smaller than
          <span className="mt-1.5 flex items-center rounded-xl border-2 border-ink bg-white has-focus-visible:outline-3 has-focus-visible:outline-offset-4">
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              disabled={locked}
              aria-describedby={`${unit} ${problem}`}
              aria-invalid={length > 0 && notYet !== null}
              className="min-h-12 w-full min-w-0 px-3 text-xl font-bold tabular-nums outline-none disabled:opacity-50"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
            />
            <span id={unit} className="pr-3 font-semibold text-muted">
              MB
            </span>
          </span>
        </label>
        <div role="group" aria-label="Ready-made sizes" className="mt-2.5 flex flex-wrap gap-2">
          {presets.map(({ label, mb }) => (
            <button
              key={label}
              type="button"
              aria-pressed={typed === mb}
              disabled={locked}
              className="min-h-10 rounded-xl border-2 border-rule bg-surface/60 px-3 text-xs font-bold text-ink transition-colors hover:border-fern disabled:opacity-50 aria-pressed:border-fern aria-pressed:bg-fern aria-pressed:text-white"
              onClick={() => setTyped(mb)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <DownloadBox
        file={file}
        wish={wish}
        fileName={compressedName(file.name)}
        noun="MP4"
        button="Download smaller MP4"
        notYet={notYet}
        notYetId={problem}
        onBusy={onBusy}
        finished={(made, url) => (
          <>
            <video src={url} controls playsInline preload="metadata" aria-label="Your smaller video" className="max-h-44 w-full bg-ink" />
            <p className="leading-normal font-semibold">
              {isTrimmed(trim) ? "Your part" : formatBytes(file.size)} is now {formatBytes(made.size)}. Play it to check how it looks.
            </p>
          </>
        )}
      />
    </form>
  );
}
