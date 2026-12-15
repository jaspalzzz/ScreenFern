"use client";

import Image from "next/image";
import { useState } from "react";
import moving from "./sample.gif";
import still from "./sample-still.png";

const SIZES = [
  { name: "Small", normal: "17 KB", smooth: "19 KB" },
  { name: "Medium", normal: "31 KB", smooth: "35 KB" },
  { name: "Large", normal: "46 KB", smooth: "50 KB" },
];

/** A GIF made here. It stays still until asked to move, since some people can't read beside something moving. */
export function GifSample() {
  const [playing, setPlaying] = useState(false);
  return (
    <section aria-labelledby="sample" className="ui-card mt-16 grid gap-8 p-6 max-md:mt-12 sm:p-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <Image
          src={playing ? moving : still}
          alt="A screen recording of ScreenFern: the camera is turned on and its shape is changed."
          className="h-auto w-full rounded-xl border border-rule"
          unoptimized
        />
        <button type="button" className="mt-3 button-line min-h-11 px-4 py-1.5 text-[15px]" onClick={() => setPlaying(!playing)}>
          {playing ? "Stop the GIF" : "Play this GIF (46 KB)"}
        </button>
      </div>
      <div className="lg:col-span-5">
        <p className="text-xs font-bold uppercase tracking-[0.09em] text-fern">Real sample</p>
        <h2 id="sample" className="subhead mt-2 mb-3">
          A real one, at every size
        </h2>
        <p className="text-[15.5px] leading-relaxed text-muted">
          We recorded 6.6 seconds of ScreenFern itself and made this on 11 December 2026, in Chrome 158. It&apos;s Large, with Normal movement. Little moves on screen, so it stays small: a 10-second test clip that never stops moving came to 1.1 MB at Medium.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-rule">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="bg-surface text-xs uppercase tracking-[0.06em] text-muted">
              <tr className="border-b border-rule">
                <th scope="col" className="px-3.5 py-2.5 font-bold">Size</th>
                <th scope="col" className="px-3.5 py-2.5 font-bold">Normal</th>
                <th scope="col" className="px-3.5 py-2.5 font-bold">Smooth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule bg-white">
              {SIZES.map(({ name, normal, smooth }) => (
                <tr key={name}>
                  <th scope="row" className="px-3.5 py-2.5 font-medium text-ink">{name}</th>
                  <td className="px-3.5 py-2.5 text-muted">{normal}</td>
                  <td className="px-3.5 py-2.5 text-muted">{smooth}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
