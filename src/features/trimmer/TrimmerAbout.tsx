import { AdSpace } from "@/features/ads/AdSpace";
import { Measured } from "@/features/site/Measured";

const STEPS = [
  {
    title: "Open your video",
    text: "Choose one, or drop it on the page. It's read straight from your device, so there is no upload to wait for.",
  },
  {
    title: "Set the two ends",
    text: "Drag the white handles, or pause where you want and press Cut before or Cut after. If you know the exact time, type it. Play shows only the part you're keeping.",
  },
  {
    title: "Download the MP4",
    text: "You get a new file. Your original stays as it was, so you can always come back and trim it another way.",
  },
];

const NOTES = [
  {
    title: "Cutting the end is the quick one",
    text: "Most MP4s can keep their picture exactly as it is when only the end goes, which is quick. Cutting the start means making the picture again. That takes longer, and the file may come out a little bigger or smaller for its length.",
  },
  {
    title: "What you cut is gone from the new file",
    text: "The parts you cut are not in the file you download.",
  },
  {
    title: "It trims the ends, not the middle",
    text: "To take something out of the middle, you'd need a full video editor. ScreenFern keeps one piece.",
  },
  {
    title: "Which videos open",
    text: "MP4, MOV and WebM files usually do. If your browser can't play a video, it can't be trimmed here.",
  },
];

export function TrimmerAbout() {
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
        heading="How long a trim takes"
        rows={[
          { label: "The whole video, one minute", value: "28 MB" },
          { label: "Last 10 seconds cut", value: "0.3 seconds, 23 MB" },
          { label: "First 10 seconds cut", value: "6.5 seconds, 25 MB" },
        ]}
      >
        We trimmed a silent one-minute 1080p screen recording on 10 December 2026, in Chrome 158 on a Mac with an M1 chip. Slower computers take longer.
      </Measured>
      <AdSpace place="trimmerMiddle" />
      <section aria-labelledby="know" className="mt-16">
        <h2 id="know" className="mb-7 text-sm font-bold uppercase tracking-[0.08em]">
          Good to know
        </h2>
        <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
          {NOTES.map(({ title, text }) => (
            <li key={title} className="border-t-2 border-ink pt-3.5">
              <h3 className="mb-1.5 text-lg font-bold">{title}</h3>
              <p className="max-w-xl leading-normal text-muted">{text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-3xl leading-normal text-muted">
          Nothing to trim yet? Make a video with the{" "}
          <a className="font-semibold text-ink underline underline-offset-4" href="/">
            screen recorder
          </a>{" "}
          or the{" "}
          <a className="font-semibold text-ink underline underline-offset-4" href="/webcam-recorder/">
            webcam recorder
          </a>
          . Both let you trim before you download.
        </p>
      </section>
      <AdSpace place="trimmerEnd" />
    </>
  );
}
