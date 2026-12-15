import type { ReactNode } from "react";
import { AdSpace } from "@/features/ads/AdSpace";
import { Measured } from "@/features/site/Measured";
import { Notes, Steps, Talk } from "@/features/site/Talk";

const LINK = "font-semibold text-ink underline underline-offset-4";

const STEPS = [
  {
    title: "Open your video",
    text: "Choose one, or drop it on the page. It's read straight from your device, so there is no upload to wait for.",
  },
  {
    title: "Set the two ends",
    text: "Drag the white handles, pause where you want and press Cut before or Cut after, or type exact times into Start at and End at. Play shows only the part you're keeping.",
  },
  {
    title: "Download the MP4",
    text: "You get a new file. Your original stays as it was, so you can always come back and trim it another way.",
  },
];

const NOTES: { title: string; text: ReactNode }[] = [
  {
    title: "Cutting the end is the quick one",
    text: "Most MP4s can keep their picture exactly as it is when only the end goes, which is quick. Cutting the start means making the picture again. That takes longer, and the file may come out a little bigger or smaller for its length.",
  },
  {
    title: "What you cut is gone from the new file",
    text: "The parts you cut are not in the file you download. You get a clean MP4 with H.264 video and AAC sound when the original has sound, so it plays in most apps and phones.",
  },
  {
    title: "Shortest clip and exact times",
    text: "You can trim down to half a second. Typing into Start at and End at lets you land on an exact second when a drag handle feels too coarse.",
  },
  {
    title: "It trims the ends, not the middle",
    text: "To take something out of the middle, you'd need a full video editor. ScreenFern keeps one piece.",
  },
  {
    title: "Which videos open",
    text: "MP4, MOV and WebM files usually do, along with any other file your browser can play. If a file won't play in this browser, it can't be trimmed here.",
  },
  {
    title: "Trim before you shrink or make a GIF",
    text: (
      <>
        Need a smaller file to email? Cutting out the slow parts first gives the{" "}
        <a className={LINK} href="/video-compressor/">
          video compressor
        </a>{" "}
        fewer seconds to fit into the same size, so the picture stays sharper.
      </>
    ),
  },
];

export function TrimmerAbout() {
  return (
    <>
      <Measured
        heading="Cutting the end took 0.3 seconds. Cutting the start took 6.5."
        rows={[
          { label: "The whole video, one minute", value: "28 MB" },
          { label: "Last 10 seconds cut", value: "0.3 seconds, 23 MB" },
          { label: "First 10 seconds cut", value: "6.5 seconds, 25 MB" },
        ]}
      >
        We trimmed a silent one-minute 1080p screen recording on 10 December 2026, in Chrome 158 on a Mac with an M1 chip. Slower computers take longer.
      </Measured>
      <AdSpace place="trimmerMiddle" />
      <Talk id="how" title="How to trim it">
        <Steps steps={STEPS} />
      </Talk>
      <Talk id="know" title="Before you cut">
        <Notes notes={NOTES} />
        <p className="mt-6 max-w-3xl text-[17px] leading-relaxed">
          Nothing to trim yet? Make a video with the{" "}
          <a className={LINK} href="/">
            screen recorder
          </a>{" "}
          or the{" "}
          <a className={LINK} href="/webcam-recorder/">
            webcam recorder
          </a>
          . Both let you trim before you download.
        </p>
      </Talk>
      <AdSpace place="trimmerEnd" />
    </>
  );
}
