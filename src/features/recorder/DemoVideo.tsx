"use client";

import { useEffect, useRef, useState } from "react";

/** The whole thing from start to finish. The video itself is only fetched once someone asks to watch. */
export function DemoVideo() {
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (playing) video.current?.focus({ preventScroll: true });
  }, [playing]);
  return (
    <section aria-labelledby="demo" className="mt-20 max-md:mt-14">
      <h2 id="demo" className="subhead mb-6">
        Watch one being made
      </h2>
      {playing ? (
        <video
          src="/demo/screenfern-demo.mp4"
          className="aspect-video w-full rounded-2xl border border-rule bg-fern shadow-lg"
          aria-label="ScreenFern from start to finish"
          controls
          autoPlay
          muted
          playsInline
          tabIndex={0}
          ref={video}
        />
      ) : (
        <button type="button" className="group relative block aspect-video w-full overflow-hidden rounded-2xl border border-rule bg-fern shadow-lg" onClick={() => setPlaying(true)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- already the right size */}
          <img src="/demo/poster.jpg" alt="" width={1280} height={720} loading="lazy" className="size-full" />
          <span className="absolute inset-0 grid place-items-end p-[4%]">
            <span className="button-solid button-main flex items-baseline gap-2.5 text-[clamp(17px,1.9vw,24px)] leading-tight">
              <span aria-hidden="true">▶</span> Play
              <span className="text-[0.7em] font-medium">37 seconds</span>
            </span>
          </span>
        </button>
      )}
    </section>
  );
}
