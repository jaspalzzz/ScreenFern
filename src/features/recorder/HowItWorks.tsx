import { Steps, Talk } from "@/features/site/Talk";
import { DemoVideo } from "./DemoVideo";

const LINK = "font-semibold underline underline-offset-4";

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

export function HowItWorks() {
  return (
    <>
      <section aria-labelledby="saved-as-you-go" className="mt-24 grid items-center gap-x-16 gap-y-8 max-md:mt-14 lg:grid-cols-2">
        <div>
          <h2 id="saved-as-you-go" className="subhead">
            If your browser closes, the recording is usually still there.
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed">
            ScreenFern saves while you record. Open it again in the same browser and you can usually get back what was saved. This doesn&apos;t work in private windows.
          </p>
        </div>
        <div aria-hidden="true" className="bg-fern p-[clamp(24px,3vw,44px)] text-white">
          <p className="flex items-center gap-3 text-xl font-semibold">
            <span className="size-4 rounded-full bg-white" />
            Recording
          </p>
          <p className="mt-1 mb-4 text-[clamp(72px,9vw,128px)] leading-none font-bold [font-stretch:70%] tabular-nums">12:47</p>
          <div className="grid grid-cols-[repeat(30,minmax(0,1fr))] gap-0.5">
            {Array.from({ length: 30 }, (_, i) => (
              <span key={i} className="h-5 bg-white" />
            ))}
          </div>
          <p className="mt-3 text-lg">Saved to this device</p>
        </div>
      </section>
      <Talk id="how" title="How to record your screen">
        <Steps steps={STEPS} />
        <p className="mt-6 max-w-4xl text-[17px] leading-relaxed">
          More help: <a className={LINK} href="/screen-recording-no-sound/">a recording with no sound</a>,{" "}
          <a className={LINK} href="/record-zoom-teams-meeting/">recording a Zoom or Teams meeting</a>, and{" "}
          <a className={LINK} href="/record-tutorial-with-face/">making a tutorial with your face in it</a>.
        </p>
      </Talk>
      <DemoVideo />
    </>
  );
}
