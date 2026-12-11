const GROUPS = [
  {
    title: "Tools",
    links: [
      { href: "/", label: "Screen recorder" },
      { href: "/webcam-recorder/", label: "Webcam recorder" },
      { href: "/video-trimmer/", label: "Video trimmer" },
      { href: "/video-compressor/", label: "Video compressor" },
      { href: "/webm-to-mp4/", label: "WebM to MP4" },
      { href: "/video-to-gif/", label: "Video to GIF" },
    ],
  },
  {
    title: "Guides",
    links: [
      { href: "/record-zoom-teams-meeting/", label: "Record a Zoom or Teams meeting" },
      { href: "/record-tutorial-with-face/", label: "Record a tutorial with your face" },
      { href: "/screen-recording-no-sound/", label: "Fix a recording with no sound" },
    ],
  },
  {
    title: "ScreenFern",
    links: [
      { href: "/how-it-works/", label: "How ScreenFern works" },
      { href: "/about/", label: "About" },
      { href: "/contact/", label: "Contact" },
      { href: "/privacy/", label: "Privacy" },
      { href: "/terms/", label: "Terms" },
      { href: "/disclaimer/", label: "Disclaimer" },
      { href: "/editorial-policy/", label: "Editorial and corrections" },
    ],
  },
];

/** Full page loads, so that a link always leads to a start screen. */
export function Footer() {
  return (
    <footer className="page-width pb-12">
      <div className="grid gap-x-6 gap-y-8 border-t-2 border-ink pt-6 sm:grid-cols-2 md:grid-cols-3">
        {GROUPS.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <p className="mb-1 text-sm font-bold uppercase tracking-[0.08em]">{title}</p>
            <ul>
              {links.map(({ href, label }) => (
                <li key={href}>
                  <a className="inline-block py-1.5 text-[15px] underline-offset-4 hover:underline" href={href}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted">ScreenFern isn't connected to Zoom, Microsoft, Google or any other company it names.</p>
    </footer>
  );
}
