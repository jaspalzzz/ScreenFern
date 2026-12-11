import type { ReactNode } from "react";
import { AdSpace } from "@/features/ads/AdSpace";
import { CompressorSample } from "./CompressorSample";

const LINK = "font-semibold text-ink underline underline-offset-4";

const STEPS = [
  {
    title: "Open the big one",
    text: "Pick a video, or drop it on the page. Your browser does the work, so nothing is sent anywhere.",
  },
  {
    title: "Say how small",
    text: "Type a size in MB, or press one of the buttons. Email is there for videos over 18 MB. If only part of it matters, drag the white handles around that part too.",
  },
  {
    title: "Watch it, then send it",
    text: "The MP4 downloads by itself, and you can play it on the page to check. If it looks rough, try a bigger size or a shorter part.",
  },
];

const NOTES: { title: string; text: ReactNode }[] = [
  {
    title: "Why 18 MB for an email",
    text: (
      <>
        <a className={LINK} href="https://support.google.com/mail/answer/6584">Gmail</a>,{" "}
        <a className={LINK} href="https://support.microsoft.com/en-us/office/sending-limits-in-outlook-com-279ee200-594c-40f0-9ec8-bb6af7735c2e">Outlook.com</a> and{" "}
        <a className={LINK} href="https://help.yahoo.com/kb/SLN5673.html">Yahoo</a> stop at 25 MB, but a file grows by about a third inside an email, so 18 leaves room.{" "}
        <a className={LINK} href="https://support.apple.com/en-us/102198">iCloud</a> stops at 20 MB for the whole message unless Mail Drop is on. Without it, type 14. Work addresses can have their own limits. Checked 11 December 2026.
      </>
    ),
  },
  {
    title: "It stays under the size you pick",
    text: "You won't get a file that's slightly too big. If your browser can't make it small enough, ScreenFern tells you and leaves your original alone.",
  },
  {
    title: "What gets given up",
    text: "Very smooth movement goes first, down to 30 pictures a second. Then the picture gets fewer pixels, because a smaller clear picture looks better than a big blocky one.",
  },
  {
    title: "Cutting beats squeezing",
    text: "Lose half the length and every second left gets twice the room. Trimming a slow start often does more for how it looks than anything else.",
  },
  {
    title: "Why the bar can jump",
    text: "Browsers are bad at guessing sizes. If the first go misses, ScreenFern makes the video again with a better guess, so it can take a few.",
  },
  {
    title: "Start from the original",
    text: "Every squeeze loses a little. If you need another size later, go back to the first video and not the small one.",
  },
];

export function CompressorAbout() {
  return (
    <>
      <section aria-labelledby="how" className="mt-16">
        <h2 id="how" className="mb-7 text-sm font-bold uppercase tracking-[0.08em]">
          How it works
        </h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map(({ title, text }, i) => (
            <li key={title} className="border-t-2 border-ink pt-3.5">
              <p aria-hidden="true" className="headline text-[64px] leading-[0.9] lg:text-[88px]">
                0{i + 1}
              </p>
              <h3 className="mt-3.5 mb-1.5 text-xl font-bold">{title}</h3>
              <p className="leading-normal text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <AdSpace place="compressorMiddle" />
      <CompressorSample />
      <section aria-labelledby="know" className="mt-16">
        <h2 id="know" className="mb-7 text-sm font-bold uppercase tracking-[0.08em]">
          Small without the mess
        </h2>
        <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {NOTES.map(({ title, text }) => (
            <li key={title} className="border-t-2 border-ink pt-3.5">
              <h3 className="mb-1.5 text-lg font-bold">{title}</h3>
              <p className="leading-normal text-muted">{text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-3xl leading-normal text-muted">
          Only a few seconds, with no sound needed? Try{" "}
          <a className={LINK} href="/video-to-gif/">
            making a GIF
          </a>
          .
        </p>
      </section>
      <AdSpace place="compressorEnd" />
    </>
  );
}
