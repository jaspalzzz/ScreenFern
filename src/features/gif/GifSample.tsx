"use client";

import Image from "next/image";
import { useState } from "react";
import moving from "./sample.gif";
import still from "./sample-still.png";

const SIZES = [
  { name: "Small", normal: "23 KB", smooth: "27 KB" },
  { name: "Medium", normal: "41 KB", smooth: "51 KB" },
  { name: "Large", normal: "69 KB", smooth: "85 KB" },
];

/** A GIF made here. It stays still until asked to move, since some people can't read beside something moving. */
export function GifSample() {
  const [playing, setPlaying] = useState(false);
  return (
    <section aria-labelledby="sample" className="mt-16 grid gap-6 border-t-2 border-ink pt-3.5 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <Image
          src={playing ? moving : still}
          alt="A screen recording of ScreenFern: the camera is turned on and its shape is changed."
          className="h-auto w-full border-2 border-ink"
          unoptimized
        />
        <button type="button" className="mt-2 min-h-11 font-semibold underline underline-offset-4" onClick={() => setPlaying(!playing)}>
          {playing ? "Stop the GIF" : "Play this GIF (69 KB)"}
        </button>
      </div>
      <div className="lg:col-span-5">
        <h2 id="sample" className="mb-1.5 text-xl font-bold">
          A real one, at every size
        </h2>
        <p className="leading-normal text-muted">
          We recorded 6.6 seconds of ScreenFern itself and made this on 10 December 2026, in Chrome 158. It&apos;s Large, with Normal movement. Little moves on screen, so it stays small: a 10-second test clip that never stops moving came to 1.1 MB at Medium.
        </p>
        <table className="mt-4 w-full text-left tabular-nums">
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-2 font-semibold">Size</th>
              <th scope="col" className="py-2 font-semibold">Normal</th>
              <th scope="col" className="py-2 font-semibold">Smooth</th>
            </tr>
          </thead>
          <tbody>
            {SIZES.map(({ name, normal, smooth }) => (
              <tr key={name} className="border-b border-rule">
                <th scope="row" className="py-2 font-normal">{name}</th>
                <td className="py-2">{normal}</td>
                <td className="py-2">{smooth}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
