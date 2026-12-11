"use client";

import { useEffect } from "react";
import { clearScratch } from "@/lib/storage/scratch";

/** A big download may still be copying when the next page opens. */
const SPARING_MS = 10 * 60 * 1000;

/** On every page, deletes videos that the file tools made on an earlier visit. Recordings are kept. */
export function ClearLeftovers() {
  useEffect(() => {
    if (typeof navigator.storage?.getDirectory !== "function") return;
    clearScratch(SPARING_MS).catch((error: unknown) => console.warn("Could not clear away old files", error));
  }, []);
  return null;
}
