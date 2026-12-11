"use client";

import { useEffect, useState } from "react";
import { detectSupport } from "@/lib/capture/support";

/** Says what this browser can make. Assumes it can until that is known. */
export function useFileTools(): { mp4: boolean; gif: boolean } {
  const [usable, setUsable] = useState({ mp4: true, gif: true });
  useEffect(() => {
    detectSupport()
      .then(({ storage, encodeH264 }) => {
        setUsable({ mp4: storage && encodeH264, gif: storage && typeof VideoDecoder === "function" });
      })
      .catch((error: unknown) => console.error("Could not check what this browser supports", error));
  }, []);
  return usable;
}
