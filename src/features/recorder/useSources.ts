"use client";

import { useEffect, useState } from "react";
import type { SessionOptions } from "@/lib/capture/session";
import { detectSupport, type CaptureSupport } from "@/lib/capture/support";
import { useStored } from "./useStored";

const DEFAULT_SOURCES: SessionOptions = { microphone: true, computerSound: false, camera: false };

function readSources(value: unknown): SessionOptions | null {
  if (typeof value !== "object" || value === null) return null;
  const { microphone, computerSound, camera } = value as Partial<SessionOptions>;
  return typeof microphone === "boolean" && typeof computerSound === "boolean" && typeof camera === "boolean"
    ? { microphone, computerSound, camera }
    : null;
}

/** What to record along with the screen, remembered between visits, and what this browser can do. */
export function useSources() {
  const [support, setSupport] = useState<CaptureSupport | null>(null);
  const [wanted, setWanted] = useStored("screenfern-sources", DEFAULT_SOURCES, readSources);

  useEffect(() => {
    let current = true;
    detectSupport()
      .then((found) => current && setSupport(found))
      .catch((error: unknown) => console.error("Could not check what this browser supports", error));
    return () => {
      current = false;
    };
  }, []);

  const options: SessionOptions = { ...wanted, computerSound: wanted.computerSound && support?.computerSound !== false };
  return { support, options, set: (change: Partial<SessionOptions>) => setWanted({ ...wanted, ...change }) };
}
