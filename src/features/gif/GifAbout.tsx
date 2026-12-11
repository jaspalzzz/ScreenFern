import { AdSpace } from "@/features/ads/AdSpace";
import { GifSample } from "./GifSample";
import { Notes, Steps, Talk } from "@/features/site/Talk";

const STEPS = [
  {
    title: "Open a video",
    text: "Choose one or drop it on the page. It's read from your device and never uploaded.",
  },
  {
    title: "Find the best bit",
    text: "Drag the white handles around it. A few seconds usually says enough, and 30 is the most. Press Play to watch just that part.",
  },
  {
    title: "Save the GIF",
    text: "It plays over and over by itself. If it's too big for where you want it, pick a smaller size and save it again.",
  },
];

const NOTES = [
  {
    title: "Why GIFs get so big",
    text: "GIF is an old format that packs moving pictures poorly. ScreenFern helps by leaving out whatever hasn't changed, so a recording of a still screen comes out far smaller than one filmed by hand.",
  },
  {
    title: "Three ways to shrink one",
    text: "Cut it shorter, choose Small, and leave Movement on Normal. Smooth shows twice as many pictures a second, so it suits quick action and costs the most.",
  },
  {
    title: "Colours are simplified",
    text: "Each picture in a GIF can have about 250 colours. Screens and drawings look right with that. Sunsets and skin can show bands.",
  },
  {
    title: "When a video is better",
    text: "GIFs have no sound and take more room. If the place you're posting plays video, an MP4 will look better. Use a GIF where it won't, such as a page that only takes pictures.",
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
          <a className="font-semibold text-ink underline underline-offset-4" href="/">
            screen recorder
          </a>
          , download it, then open it here.
        </p>
      </Talk>
      <AdSpace place="gifEnd" />
    </>
  );
}
