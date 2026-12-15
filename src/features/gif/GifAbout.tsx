import type { ReactNode } from "react";
import { AdSpace } from "@/features/ads/AdSpace";
import { GifSample } from "./GifSample";
import { Notes, Steps, Talk } from "@/features/site/Talk";

const LINK = "font-semibold text-ink underline underline-offset-4";

const STEPS = [
  {
    title: "Open a video",
    text: "Choose one or drop it on the page. It's read from your device and never uploaded.",
  },
  {
    title: "Find the best bit",
    text: "Drag the white handles around it, or type times into Start at and End at. A few seconds usually says enough, and 30 is the most. Videos longer than 10 seconds start with the first 10 seconds selected.",
  },
  {
    title: "Save the GIF",
    text: "It plays over and over by itself. If it's too big for where you want it, pick a smaller size or a shorter clip and save it again.",
  },
];

const NOTES: { title: string; text: ReactNode }[] = [
  {
    title: "What Small, Medium and Large mean",
    text: "Small makes the longer side 320 pixels, Medium makes it 480, and Large makes it 640. Normal movement saves 10 pictures a second; Smooth saves 20, which doubles the files for action on screen.",
  },
  {
    title: "Why GIFs get so big",
    text: "GIF is an old format that packs moving pictures poorly. ScreenFern helps by leaving out whatever hasn't changed, so a recording of a still screen comes out far smaller than one filmed by hand.",
  },
  {
    title: "Three ways to shrink one",
    text: "Cut it shorter, choose Small, and leave Movement on Normal. Many chat apps and forms refuse GIFs over 10 MB, and ScreenFern warns you if yours goes past that.",
  },
  {
    title: "Colours are simplified",
    text: "Each picture in a GIF can have about 250 colours. Screens and drawings look right with that. Sunsets and skin can show bands.",
  },
  {
    title: "When a video is better",
    text: (
      <>
        GIFs have no sound and take more room. If the place you&apos;re posting plays video, an MP4 will look better — try the{" "}
        <a className={LINK} href="/video-compressor/">
          video compressor
        </a>{" "}
        instead. Use a GIF where video isn&apos;t accepted, such as a page that only takes pictures.
      </>
    ),
  },
  {
    title: "Putting one in an email",
    text: "Some email apps show only the first picture. Start your GIF on one that makes sense by itself.",
  },
];

export function GifAbout() {
  return (
    <>
      <GifSample />
      <AdSpace place="gifMiddle" />
      <Talk id="how" title="How to make one">
        <Steps steps={STEPS} />
      </Talk>
      <Talk id="know" title="Make a better GIF">
        <Notes notes={NOTES} />
        <p className="mt-6 max-w-3xl text-[17px] leading-relaxed">
          Showing how something works? Make the video with the{" "}
          <a className={LINK} href="/">
            screen recorder
          </a>
          , download it, then open it here.
        </p>
      </Talk>
      <AdSpace place="gifEnd" />
    </>
  );
}
