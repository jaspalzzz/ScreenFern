"use client";

import { usePathname } from "next/navigation";

const TOOLS = [
  { href: "/webcam-recorder/", label: "Webcam" },
  { href: "/video-trimmer/", label: "Trim" },
  { href: "/video-compressor/", label: "Compress" },
  { href: "/webm-to-mp4/", label: "To MP4" },
  { href: "/video-to-gif/", label: "To GIF" },
];

const bare = (path: string) => path.replace(/\/$/, "");

/** Full page loads, so that a link always leads to a start screen. */
export function ToolMenu() {
  const path = usePathname();
  return (
    <nav aria-label="Tools" className="flex gap-x-5 max-sm:gap-x-3.5 max-sm:text-sm text-[15px] font-semibold">
      {TOOLS.map(({ href, label }) => (
        <a
          key={href}
          className="-my-3 block py-3 underline-offset-4 hover:underline aria-[current]:underline aria-[current]:decoration-2"
          aria-current={bare(path) === bare(href) ? "page" : undefined}
          href={href}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}
