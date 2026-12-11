import { AdSpace } from "@/features/ads/AdSpace";
import { GifSample } from "./GifSample";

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
      <AdSpace place="gifMiddle" />
      <GifSample />
      <section aria-labelledby="know" className="mt-16">
        <h2 id="know" className="mb-7 text-sm font-bold uppercase tracking-[0.08em]">
          Make a better GIF
        </h2>
        <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-6">
          {NOTES.map(({ title, text }, i) => (
            <li key={title} className={`border-t-2 border-ink pt-3.5 ${i < 3 ? "lg:col-span-2" : "lg:col-span-3"}`}>
              <h3 className="mb-1.5 text-lg font-bold">{title}</h3>
              <p className="max-w-xl leading-normal text-muted">{text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-3xl leading-normal text-muted">
          Showing how something works? Make the video with the{" "}
          <a className="font-semibold text-ink underline underline-offset-4" href="/">
            screen recorder
          </a>
          , download it, then open it here.
        </p>
      </section>
      <AdSpace place="gifEnd" />
    </>
  );
}
