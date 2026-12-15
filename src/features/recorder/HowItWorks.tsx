import type { ReactNode } from "react";
import { Table } from "@/features/article/Article";
import { Notes, Steps, Talk } from "@/features/site/Talk";
import { DemoVideo } from "./DemoVideo";

const LINK = "font-semibold underline underline-offset-4";

const COMPANION_TOOLS = [
  { href: "/video-trimmer/", badge: "CUT", title: "Video trimmer", text: "Cut the start and end cleanly into an MP4." },
  { href: "/video-compressor/", badge: "MB", title: "Video compressor", text: "Pick an exact MB target for email or chat." },
  { href: "/webm-to-mp4/", badge: "MP4", title: "WebM to MP4", text: "Batch convert WebM clips for iPhone and apps." },
  { href: "/video-to-gif/", badge: "GIF", title: "Video to GIF", text: "Turn up to 30 seconds into a looping GIF." },
  { href: "/webcam-recorder/", badge: "CAM", title: "Webcam recorder", text: "Check lighting and mic before recording." },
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
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.09em] text-fern">Everything in one place</p>
            <h2 id="companion-tools" className="subhead mt-1">
              Finish your video without leaving the browser
            </h2>
          </div>
          <p className="text-sm text-muted">All 5 companion tools run locally on your device</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {COMPANION_TOOLS.map(({ href, badge, title, text }) => (
            <a key={href} href={href} className="ui-card ui-card-hover block p-4">
              <span aria-hidden="true" className="mb-3 inline-grid h-9 min-w-10 place-items-center rounded-xl bg-fern-soft px-2.5 text-xs font-extrabold tracking-wide text-fern">
                {badge}
              </span>
              <h3 className="text-[15.5px] font-bold text-ink">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="saved-as-you-go" className="ui-card mt-16 grid items-center gap-x-10 gap-y-8 p-6 max-md:mt-12 sm:p-9 lg:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.09em] text-fern">Built for reliability</p>
          <h2 id="saved-as-you-go" className="subhead mt-2">
            If your browser closes, the recording is usually still there.
          </h2>
          <p className="mt-4 max-w-lg text-[16.5px] leading-relaxed text-muted">
            ScreenFern saves while you record. Open it again in the same browser and you can usually get back what was saved. This doesn&apos;t work in private windows.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-fern-deep">
            <span className="rounded-full bg-fern-soft px-3 py-1">Tested up to 2 hours</span>
            <span className="rounded-full bg-fern-soft px-3 py-1">Low-space warning before start</span>
          </div>
        </div>
        <div aria-hidden="true" className="rounded-2xl bg-[#111513] p-6 text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="flex items-center gap-2 font-bold tracking-wide">
              <span className="size-2.5 rounded-full bg-record" />
              RECORDING
            </p>
            <span className="rounded-full border border-fern bg-fern/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#8be2b2]">
              ✓ Saved to this device
            </span>
          </div>
          <p className="mt-4 text-[clamp(56px,7vw,84px)] leading-none font-bold [font-stretch:72%] tabular-nums">12:47</p>
          <div className="mt-5 grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1">
            {Array.from({ length: 24 }, (_, i) => (
              <span key={i} className={`h-5 rounded-sm ${i < 18 ? "bg-fern" : i === 18 ? "bg-[#2da468]" : "bg-white/15"}`} />
            ))}
          </div>
          <div className="mt-3 flex justify-between text-[11px] text-white/65">
            <span>Saved in private browser storage</span>
            <span>Every second</span>
          </div>
        </div>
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
