"use client";

import { useEffect } from "react";

/** Keeps the display from sleeping while `on`. Browsers let go of it whenever the page is hidden, so it is asked for again. */
export function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let current = true;
    const ask = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const got = await navigator.wakeLock.request("screen");
        if (current) lock = got;
        else await got.release();
      } catch (error) {
        console.warn("The display may go to sleep", error);
      }
    };
    void ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      current = false;
      document.removeEventListener("visibilitychange", ask);
      void lock?.release().catch(() => {});
    };
  }, [on]);
}
