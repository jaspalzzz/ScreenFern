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
    <section aria-labelledby="sample" className="mt-20 grid gap-8 max-md:mt-14 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <Image
          src={playing ? moving : still}
          alt="A screen recording of ScreenFern: the camera is turned on and its shape is changed."
          className="h-auto w-full border border-rule"
          unoptimized
        />
        <button type="button" className="mt-3 button-line min-h-11 px-4 py-1.5 text-[15px]" onClick={() => setPlaying(!playing)}>
          {playing ? "Stop the GIF" : "Play this GIF (46 KB)"}
        </button>
      </div>
      <div className="lg:col-span-5">
        <h2 id="sample" className="subhead mb-4">
          A real one, at every size
        </h2>
        <p className="text-[17px] leading-relaxed">
          We recorded 6.6 seconds of ScreenFern itself and made this on 11 December 2026, in Chrome 158. It&apos;s Large, with Normal movement. Little moves on screen, so it stays small: a 10-second test clip that never stops moving came to 1.1 MB at Medium.
        </p>
        <table className="mt-4 w-full text-left tabular-nums">
          <thead>
            <tr className="border-b border-ink">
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
