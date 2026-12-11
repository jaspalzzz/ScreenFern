import { Notes, Steps, Talk } from "@/features/site/Talk";

const STEPS = [
  {
    title: "Turn on your camera",
    text: "See how you look, and check that your microphone hears you, before anything is recorded. If you have more than one camera or microphone, pick the one you want.",
  },
  {
    title: "Look up and talk",
    text: "A three-second countdown gives you time to find the lens. It saves while you speak, so if your browser closes you can usually recover most of it here. Don't rely on a private window, which doesn't keep recordings.",
  },
  {
    title: "Tidy up the ends",
    text: "Nobody needs to see you reach for the mouse. Drag the handles past it and save the rest as an MP4. A browser that can't make MP4s gives you its own video file.",
  },
];

const TIPS = [
  { title: "Face the light", text: "Sit facing a window or a lamp. With the light behind you, your face turns dark." },
  { title: "Raise the camera to your eyes", text: "A few books under a laptop stop the camera looking up at you." },
  { title: "Watch the sound bar", text: "If it hardly moves when you talk, come closer or pick another microphone." },
  { title: "Try ten seconds first", text: "Record a little, play it back, and delete it. It's quicker than doing the whole thing twice." },
];

export function WebcamAbout() {
  return (
    <>
      <Talk id="tips" title="Look and sound better">
        <Notes notes={TIPS} />
      </Talk>
      <Talk id="how" title="How to record yourself">
        <Steps steps={STEPS} />
      </Talk>
      <Talk id="know" title="You decide when the camera is on">
        <div className="mt-6 max-w-3xl space-y-4 text-[17px] leading-relaxed">
          <p>Your camera stays off until you turn it on, and goes off when a recording ends. It comes back on when you return to record another. ScreenFern never uploads your video.</p>
          <p>An hour of video takes up to about 1.4 GB while it is in your browser, and an MP4 needs room of its own too.</p>
          <p>
            Showing something on your screen as well? The{" "}
            <a className="font-semibold text-ink underline underline-offset-4" href="/">
              screen recorder
            </a>{" "}
            can put your camera in a corner of the picture.
          </p>
        </div>
      </Talk>
    </>
  );
}
