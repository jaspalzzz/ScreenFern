"use client";

import { usePathname } from "next/navigation";

const TOOLS = [
  { href: "/webcam-recorder/", label: "Webcam" },
  { href: "/video-trimmer/", label: "Trim" },
  { href: "/webm-to-mp4/", label: "WebM to MP4" },
  { href: "/video-to-gif/", label: "GIF" },
];

const bare = (path: string) => path.replace(/\/$/, "");

/** Full page loads, so that a link always leads to a start screen. */
export function ToolMenu() {
  const path = usePathname();
  return (
    <nav aria-label="Tools" className="flex gap-x-5 text-[15px] font-semibold">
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
