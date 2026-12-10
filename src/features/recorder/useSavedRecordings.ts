"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteRecording, findSaved, renameRecording, type SavedRecording } from "@/lib/storage/recordings";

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

  const rename = useCallback(async (id: string, name: string) => {
    await renameRecording(id, name);
    setSaved(await findSaved());
  }, []);

  return { saved, failed, rename, remove };
}
