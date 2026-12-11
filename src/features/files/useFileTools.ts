"use client";

import { useEffect, useState } from "react";
import { detectSupport } from "@/lib/capture/support";
import { clearScratch } from "@/lib/storage/scratch";

/** Gets a file tool ready, and says what this browser can make. Assumes it can until that is known. */
export function useFileTools(): { mp4: boolean; gif: boolean } {
  const [usable, setUsable] = useState({ mp4: true, gif: true });
  useEffect(() => {
    detectSupport()
      .then(({ storage, encodeH264 }) => {
        setUsable({ mp4: storage && encodeH264, gif: storage && typeof VideoDecoder === "function" });
        return storage ? clearScratch() : undefined;
      })
      .catch((error: unknown) => console.error("Could not get ready", error));
  }, []);
  return usable;
}
