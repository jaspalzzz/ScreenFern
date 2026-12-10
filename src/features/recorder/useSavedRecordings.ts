"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteRecording, findSaved, type SavedRecording } from "@/lib/storage/recordings";

/** Every recording kept in this browser. */
export function useSavedRecordings() {
  const [saved, setSaved] = useState<SavedRecording[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    findSaved()
      .then((found) => current && setSaved(found))
      .catch((error: unknown) => {
        console.error("Could not look for saved recordings", error);
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, []);

  /** Resolves to the recordings left. */
  const remove = useCallback(async (id: string): Promise<SavedRecording[]> => {
    await deleteRecording(id);
    const left = await findSaved();
    setSaved(left);
    return left;
  }, []);

  return { saved, failed, remove };
}
