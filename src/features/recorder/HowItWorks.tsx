const STEPS = [
  {
    title: "Press Start",
    text: "Your browser asks what to share: your whole screen, one window or, in some browsers, a single tab. Add your microphone and camera if you want them.",
  },
  {
    title: "Record",
    text: "It saves in your browser as you go, at up to 1080p. If your browser closes, reopen ScreenFern in the same browser: you can usually get back what was saved. This doesn't work in private windows.",
  },
  {
    title: "Trim and download",
    text: "Cut the start and end, place your camera where you like, and download an MP4, or the original video if your browser can't make one.",
  },
];

export function HowItWorks() {
  return (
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
  );
}
