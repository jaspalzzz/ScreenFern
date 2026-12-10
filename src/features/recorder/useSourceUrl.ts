"use client";

import { useEffect, useState } from "react";
import { readSource } from "@/lib/storage/recordings";

export const UNREADABLE = "unreadable";

/** An address for one of a recording's files: null while it is being read, or UNREADABLE. */
export function useSourceUrl(recordingId: string, fileName: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!fileName) return;
    let made: string | null = null;
    let current = true;
    readSource(recordingId, fileName)
      .then((file) => {
        if (!current) return;
        made = URL.createObjectURL(file);
        setUrl(made);
      })
      .catch((error: unknown) => {
        console.error(`Could not read ${fileName}`, error);
        if (current) setUrl(UNREADABLE);
      });
    return () => {
      current = false;
      setUrl(null);
      if (made) URL.revokeObjectURL(made);
    };
  }, [recordingId, fileName]);
  return url;
}
