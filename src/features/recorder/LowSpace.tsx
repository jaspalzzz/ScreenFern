"use client";

import { useEffect, useState } from "react";
import { freeSpace } from "@/lib/storage/recordings";
import { formatBytes } from "./format";

/** Making the MP4 needs as much room again as the recording, so only half the free space can hold a recording. */
const SHARE_FOR_RECORDING = 0.5;
/** Below this, warn before recording: about 25 minutes of a screen at the usual quality. */
const LOW_SPACE_BYTES = 1e9;

/** Warns before recording when there is little room. `changes` goes up whenever a saved recording is deleted. */
export function LowSpace({ changes }: { changes: number }) {
  const [space, setSpace] = useState<number | null>(null);
  useEffect(() => {
    let current = true;
    freeSpace()
      .then((free) => current && setSpace(free === null ? null : free * SHARE_FOR_RECORDING))
      .catch((error: unknown) => console.warn("Could not measure the free space", error));
    return () => {
      current = false;
    };
  }, [changes]);
  if (space === null || space >= LOW_SPACE_BYTES) return null;
  return <p className="mt-2 text-sm">Space is low: your browser has room for a recording of about {formatBytes(space)}. Deleting saved recordings makes more.</p>;
}
