"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const TOOLS = [
  { href: "/", label: "Screen", full: "Screen recorder" },
  { href: "/webcam-recorder/", label: "Webcam", full: "Webcam recorder" },
  { href: "/video-trimmer/", label: "Trim", full: "Video trimmer" },
  { href: "/video-compressor/", label: "Compress", full: "Video compressor" },
  { href: "/webm-to-mp4/", label: "To MP4", full: "WebM to MP4" },
  { href: "/video-to-gif/", label: "To GIF", full: "Video to GIF" },
];

const GUIDES = [
  { href: "/record-zoom-teams-meeting/", label: "Record a Zoom or Teams meeting" },
  { href: "/record-tutorial-with-face/", label: "Record a tutorial with your face" },
  { href: "/screen-recording-no-sound/", label: "Fix a recording with no sound" },
];

const bare = (path: string) => path.replace(/\/$/, "");

/** Full page loads, so that a link always leads to a start screen. */
export function ToolMenu() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={root} className="flex items-center">
      {/* Desktop & tablet landscape navigation */}
      <nav aria-label="Tools" className="hidden items-center gap-1 text-sm font-semibold text-muted md:flex">
        {TOOLS.map(({ href, label }) => {
          const active = bare(path) === bare(href);
          return (
            <a
              key={href}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 transition-colors ${
                active ? "bg-ink text-white" : "hover:bg-surface hover:text-ink"
              }`}
              aria-current={active ? "page" : undefined}
              href={href}
            >
              {label}
            </a>
          );
        })}
      </nav>

      {/* Mobile hamburger toggle */}
      <button
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-xl border border-rule bg-white text-ink transition-colors hover:bg-surface md:hidden"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-tool-menu"
        onClick={() => setOpen((was) => !was)}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="size-5">
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      {/* Mobile dropdown menu */}
      {open && (
        <div
          id="mobile-tool-menu"
          className="absolute inset-x-0 top-full z-30 border-b border-rule bg-canvas shadow-xl md:hidden"
        >
          <div className="page-width py-4">
            <nav aria-label="Mobile tools">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.09em] text-fern">Tools</p>
              <ul className="grid grid-cols-2 gap-2">
                {TOOLS.map(({ href, full }) => {
                  const active = bare(path) === bare(href);
                  return (
                    <li key={href}>
                      <a
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={`block rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                          active
                            ? "border-ink bg-ink text-white"
                            : "border-rule bg-white text-ink hover:border-fern hover:bg-fern-soft"
                        }`}
                      >
                        {full}
                      </a>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 mb-2 text-[11px] font-bold uppercase tracking-[0.09em] text-fern">Guides</p>
              <ul className="space-y-1">
                {GUIDES.map(({ href, label }) => {
                  const active = bare(path) === bare(href);
                  return (
                    <li key={href}>
                      <a
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          active ? "bg-fern-soft font-semibold text-fern-deep" : "text-muted hover:bg-surface hover:text-ink"
                        }`}
                      >
                        {label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
