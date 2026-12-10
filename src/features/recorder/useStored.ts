"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SAVE_DELAY_MS = 300;

/** A choice remembered in this browser between visits. `read` checks what was stored; null means start fresh. */
export function useStored<T>(key: string, initial: T, read: (value: unknown) => T | null): [T, (value: T) => void] {
  const [value, setValue] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    try {
      const stored = read(JSON.parse(localStorage.getItem(key) ?? "null"));
      if (stored !== null) setValue(stored);
    } catch (error) {
      console.warn(`Could not read ${key}`, error);
    }
  }, [key, read]);

  const change = useCallback(
    (next: T) => {
      setValue(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch (error) {
          console.warn(`Could not remember ${key}`, error);
        }
      }, SAVE_DELAY_MS);
    },
    [key],
  );
  return [value, change];
}
