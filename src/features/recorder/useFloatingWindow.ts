"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SIZE = { width: 340, height: 148 };

declare global {
  interface Window {
    /** Chrome and Edge only. */
    documentPictureInPicture?: { requestWindow(size: { width: number; height: number }): Promise<Window> };
  }
}

/** A small window that stays on top of everything else. Null `open` where the browser has none. */
export function useFloatingWindow(openOnLeaving: boolean) {
  const [floating, setFloating] = useState<Window | null>(null);
  const [supported, setSupported] = useState(false);
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
    };
  }, []);
  const open = useCallback(async () => {
    const opened = await openWindow();
    // The recording can end while it is opening.
    if (gone.current) opened?.close();
    else if (opened) setFloating(opened);
  }, []);

  useEffect(() => setSupported(window.documentPictureInPicture !== undefined), []);

  useEffect(() => {
    if (!floating) return;
    const closed = () => setFloating(null);
    floating.addEventListener("pagehide", closed);
    return () => {
      floating.removeEventListener("pagehide", closed);
      floating.close();
    };
  }, [floating]);

  // Chrome runs this when the person switches tabs, as long as the microphone or camera is being recorded.
  useEffect(() => {
    if (!supported || !openOnLeaving) return;
    const handle = (handler: (() => void) | null) => {
      try {
        navigator.mediaSession.setActionHandler("enterpictureinpicture" as MediaSessionAction, handler);
      } catch {
        // Older versions do not know this action; the button still works.
      }
    };
    handle(() => void open());
    return () => handle(null);
  }, [open, openOnLeaving, supported]);

  return { floating, open: supported ? () => void open() : null, close: () => setFloating(null) };
}

async function openWindow(): Promise<Window | null> {
  try {
    const opened = await window.documentPictureInPicture!.requestWindow(SIZE);
    const root = opened.document.documentElement;
    root.lang = document.documentElement.lang;
    root.className = document.documentElement.className;
    opened.document.title = document.title;
    for (const style of document.head.querySelectorAll<HTMLLinkElement | HTMLStyleElement>('link[rel="stylesheet"], style')) {
      const copy = style.cloneNode(true) as typeof style;
      if (style instanceof HTMLLinkElement) (copy as HTMLLinkElement).href = style.href;
      opened.document.head.append(copy);
    }
    return opened;
  } catch (error) {
    console.warn("The floating controls did not open", error);
    return null;
  }
}
