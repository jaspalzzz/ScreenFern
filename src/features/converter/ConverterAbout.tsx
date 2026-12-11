import type { ReactNode } from "react";
import { AdSpace } from "@/features/ads/AdSpace";
import { Measured } from "@/features/site/Measured";

const STEPS = [
  {
    title: "Choose your WebM",
    text: "Pick one or several, or drop them on the page. They're read from your device and never uploaded.",
  },
  {
    title: "Let it work",
    text: "Each video is converted in turn. You can switch to another tab, but keep this page open until it's done.",
  },
  {
    title: "Save the MP4",
    text: "A single video downloads by itself when it's ready. With several, press Download beside each one. Your WebM files stay as they were.",
  },
];

const NOTES: { title: string; text: ReactNode }[] = [
  {
    title: "Why some apps won't open a WebM",
    text: "WebM was made for web pages, so browsers play it, but some apps and devices don't. The MP4 you get here has H.264 video and AAC sound, a pairing that is very widely supported.",
  },
  {
    title: "For an iPhone",
    text: (
      <>
        Convert it, send the MP4 to the phone with AirDrop, email or a message, then save it to Photos. For the iPhone 16 Pro Max,{" "}
        <a className="font-semibold text-ink underline underline-offset-4" href="https://support.apple.com/en-us/121032">
          Apple lists H.264 video but not WebM
        </a>{" "}
        (checked 10 December 2026).
      </>
    ),
  },
  {
    title: "Renaming it doesn't convert it",
    text: "Changing the ending from .webm to .mp4 only changes the name. The video inside is the same, so an app that refused it will usually refuse it again.",
  },
  {
    title: "The MP4 may be bigger",
    text: "WebM usually squeezes video harder, so the MP4 gets extra room to keep it looking alike. Anything see-through turns solid, because this kind of MP4 can't be transparent.",
  },
  {
    title: "When it takes a moment, and when it doesn't",
    text: "Most WebMs need every picture made again, so a long one takes a while. If yours already has H.264 video inside, as some screen recorders save, it's copied across untouched, which is much quicker.",
  },
  {
    title: "Recorded with ScreenFern?",
    text: "You don't need this page. Open the recording and press Download MP4.",
  },
];

export function ConverterAbout() {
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
      <Measured
        heading="How long one takes"
        rows={[
          { label: "The WebM we started with", value: "24 MB" },
          { label: "The MP4 it became", value: "28 MB" },
          { label: "Time taken", value: "8 seconds" },
        ]}
      >
        A minute of screen recording, at 1080p and with no sound. Tested in Chrome 158 on an M1 Mac, 10 December 2026. An older laptop will need more time.
      </Measured>
      <AdSpace place="converterMiddle" />
      <section aria-labelledby="know" className="mt-16">
        <h2 id="know" className="mb-7 text-sm font-bold uppercase tracking-[0.08em]">
          Good to know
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
          Want only part of it? The{" "}
          <a className="font-semibold text-ink underline underline-offset-4" href="/video-trimmer/">
            video trimmer
          </a>{" "}
          opens WebM too, and saves the piece you keep as an MP4.
        </p>
      </section>
      <AdSpace place="converterEnd" />
    </>
  );
}
