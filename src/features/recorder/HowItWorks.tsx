import type { ReactNode } from "react";
import { Table } from "@/features/article/Article";
import { Notes, Steps, Talk } from "@/features/site/Talk";
import { DemoVideo } from "./DemoVideo";

const LINK = "font-semibold underline underline-offset-4";

/** Each tool's icon is a 24-unit line drawing, in the same style as the recorder's source switches. */
const COMPANION_TOOLS = [
  {
    href: "/video-trimmer/",
    title: "Video trimmer",
    text: "Cut the start and end cleanly into an MP4.",
    icon: "M6 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM8.2 7.8L20 18M8.2 16.2L20 6",
  },
  { href: "/video-compressor/", title: "Video compressor", text: "Pick an exact MB target for email or chat.", icon: "M6 3h8l4 4v14H6zM14 3v4h4M12 10v7M9 14l3 3 3-3" },
  { href: "/webm-to-mp4/", title: "WebM to MP4", text: "Batch convert WebM clips for iPhone and apps.", icon: "M4 8h14l-4-4M20 16H6l4 4" },
  {
    href: "/video-to-gif/",
    title: "Video to GIF",
    text: "Turn up to 30 seconds into a looping GIF.",
    icon: "M4 4h16v16H4zM8 4v16M16 4v16M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4",
  },
  { href: "/webcam-recorder/", title: "Webcam recorder", text: "Check lighting and mic before recording.", icon: "M3 6h12v12H3zM15 11l6-4v10l-6-4z" },
];

const STEPS = [
  {
    title: "Press Start recording",
    text: "Your browser asks what to share: your whole screen, one window or, in some browsers, a single tab. Add your voice and camera if you want them.",
  },
  {
    title: "Show what you mean",
    text: "It's recorded at up to 1080p. Carry on in any tab or window.",
  },
  {
    title: "Stop, trim and download",
    text: "Cut the start and end, place your camera where you like, and download an MP4, or the original video if your browser can't make one.",
  },
];

const NOTES = [
  {
    title: "What it doesn't do",
    text: "ScreenFern gives you a file, not a link to share. It trims the start and end, but can't cut a piece out of the middle.",
  },
  {
    title: "Sound from a video or a call",
    text: "In Chrome, share the tab it's playing in and turn on the switch for its sound. If you asked for computer sound and your browser isn't sharing any, ScreenFern stops and tells you before it records.",
  },
  {
    title: "Your face, moved afterwards",
    text: "Your camera is saved as its own video. So once you've finished, you can drag your face to another corner, change its shape, or take it out.",
  },
  {
    title: "How long you can record",
    text: "It depends on how much space your browser allows. Our longest test ran for two hours, in Chrome on a Mac. If your browser says space is low, ScreenFern warns you before you start.",
  },
  {
    title: "Where recordings are kept",
    text: "They stay in this browser, on this computer, with no account needed. Clearing the browser's data for this site deletes them, so download the ones you want to keep.",
  },
];

const BROWSERS: ReactNode[][] = [
  [
    "Chrome & Edge (Desktop)",
    "Full support for screen, microphone, camera, tab audio, and MP4 export (verified end-to-end in Chrome on macOS).",
  ],
  [
    "Firefox (Desktop)",
    <>
      Supports screen, microphone, and MP4 download.{" "}
      <a className={LINK} href="https://caniuse.com/mdn-api_mediadevices_getdisplaymedia_audio_capture_support">
        Computer/tab audio capture is not supported
      </a>{" "}
      in Firefox.
    </>,
  ],
  [
    "Safari (macOS)",
    <>
      Supports screen and microphone capture via{" "}
      <a className={LINK} href="https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia#browser_compatibility">
        getDisplayMedia
      </a>
      , without computer/tab audio capture.
    </>,
  ],
  [
    "Phones & Tablets",
    <>
      <a className={LINK} href="https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia#browser_compatibility">
        Android browsers cannot
      </a>{" "}
      record the screen from a web page, and iOS support is limited. Use a laptop or desktop for screen recording.
    </>,
  ],
];

export function HowItWorks() {
  return (
    <>
      <section aria-labelledby="companion-tools" className="mt-16 max-md:mt-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <h2 id="companion-tools" className="subhead">
            Finish your video without leaving the browser
          </h2>
          <p className="text-sm text-muted">All 5 companion tools run locally on your device</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {COMPANION_TOOLS.map(({ href, title, text, icon }) => (
            <a
              key={href}
              href={href}
              className="group ui-card ui-card-hover flex h-full items-center gap-3 p-4 sm:flex-col sm:items-stretch sm:gap-0"
            >
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-fern-soft text-fern sm:mb-3">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="size-5">
                  <path d={icon} />
                </svg>
              </span>
              <div className="min-w-0 flex-1 sm:flex-none">
                <h3 className="text-[15.5px] font-bold text-ink">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
              </div>
              {/* Says it can be opened without needing a hover, which touch screens don't have. */}
              <span aria-hidden="true" className="flex shrink-0 items-center gap-1 text-sm font-bold text-fern group-hover:text-fern-deep sm:mt-auto sm:pt-3">
                <span className="max-sm:hidden">Open</span>
                <span className="text-lg transition-transform group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 sm:text-sm">→</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="saved-as-you-go" className="ui-card mt-16 p-6 max-md:mt-12 sm:p-9">
        <h2 id="saved-as-you-go" className="subhead max-w-3xl">
          If your browser closes, the recording is usually still there.
        </h2>
        <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-muted">
          ScreenFern saves while you record. Open it again in the same browser and you can usually get back what was saved. This doesn&apos;t work in private windows.
        </p>
      </section>

      <Talk id="how" title="How to record your screen">
        <Steps steps={STEPS} />
        <p className="mt-6 max-w-4xl text-[16px] leading-relaxed text-muted">
          More help: <a className={`${LINK} text-ink`} href="/screen-recording-no-sound/">a recording with no sound</a>,{" "}
          <a className={`${LINK} text-ink`} href="/record-zoom-teams-meeting/">recording a Zoom or Teams meeting</a>, and{" "}
          <a className={`${LINK} text-ink`} href="/record-tutorial-with-face/">making a tutorial with your face in it</a>.
        </p>
      </Talk>
      <DemoVideo />
      <Talk id="know" title="What this screen recorder can and can't do">
        <Notes notes={NOTES} />
      </Talk>
      <Talk id="browsers" title="Will it work on your computer?">
        <p className="mt-4 mb-5 max-w-3xl text-[16px] leading-relaxed text-muted">
          There&apos;s nothing to install. ScreenFern runs on standard browser APIs — here&apos;s what each browser supports as of 15 December 2026. See{" "}
          <a className={`${LINK} text-ink`} href="/how-it-works/">how ScreenFern works</a> for technical details.
        </p>
        <div className="max-w-4xl">
          <Table head={["Where", "What to expect"]} rows={BROWSERS} />
        </div>
      </Talk>
    </>
  );
}
