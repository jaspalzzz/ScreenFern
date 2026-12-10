"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SAVE_DELAY_MS = 300;

/** A choice remembered in this browser between visits. `initial` and `read` must not change between renders. */
export function useStored<T>(key: string, initial: T, read: (value: unknown) => T | null): [T, (value: T) => void] {
  const [value, setValue] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let stored: T | null = null;
    try {
      stored = read(JSON.parse(localStorage.getItem(key) ?? "null"));
    } catch (error) {
      console.warn(`Could not read ${key}`, error);
    }
    setValue(stored ?? initial);
  }, [initial, key, read]);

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

export function forgetStored(key: string) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn(`Could not forget ${key}`, error);
  }
}
