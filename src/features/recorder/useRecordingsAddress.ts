"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { RecordingManifest } from "@/lib/storage/manifest";
import { findSaved } from "@/lib/storage/recordings";

const RECORDINGS_HASH = "#recordings";

interface Address {
  view: "start" | "live" | "recordings";
  idle: boolean;
  heading: RefObject<HTMLElement | null>;
  review: (manifest: RecordingManifest) => void;
  reset: () => void;
}

/** Gives the recordings their own address, so Back and Reload do what people expect, and moves focus when the view changes. */
export function useRecordingsAddress({ view, idle, heading, review, reset }: Address) {
  const lastView = useRef(view);
  useLayoutEffect(() => {
    if (lastView.current === view) return;
    lastView.current = view;
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
    if (view === "recordings" && window.location.hash !== RECORDINGS_HASH) window.history.pushState(null, "", RECORDINGS_HASH);
    if (view !== "recordings" && window.location.hash === RECORDINGS_HASH) window.history.replaceState(null, "", window.location.pathname);
  }, [heading, view]);

  useEffect(() => {
    if (view === "live") return;
    const openNewest = () =>
      findSaved()
        .then((found) => {
          const newest = found.find((r) => r.manifest)?.manifest;
          if (newest) review(newest);
          else window.history.replaceState(null, "", window.location.pathname);
        })
        .catch((error: unknown) => console.error("Could not open the recordings", error));
    const follow = () => {
      const wanted = window.location.hash === RECORDINGS_HASH ? "recordings" : "start";
      if (wanted === view) return;
      if (wanted === "start") reset();
      else if (idle) void openNewest();
    };
    if (view === "start") follow();
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, [idle, reset, review, view]);
}
