import { useCallback, useEffect, useRef } from "react";

/**
 * Pressing a button that then disappears drops the keyboard back to the top of the page. Once `keep` has been called,
 * each change of `state` moves it to the first control left in the box instead.
 */
export function useKeepFocus(state: string) {
  const box = useRef<HTMLElement>(null);
  const keeping = useRef(false);
  useEffect(() => {
    if (!keeping.current) return;
    // Once it is over, a change made elsewhere on the page must not bring them back here.
    if (state !== "working") keeping.current = false;
    if (document.activeElement !== document.body) return;
    const control = box.current?.querySelector<HTMLElement>("a[href], button:not(:disabled)");
    (control ?? box.current)?.focus({ preventScroll: true });
  }, [state]);
  const keep = useCallback(() => {
    keeping.current = true;
  }, []);
  return { box, keep };
}
