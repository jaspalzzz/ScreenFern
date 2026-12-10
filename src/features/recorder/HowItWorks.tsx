const STEPS = [
  {
    title: "Pick what to share",
    text: "Your whole screen, one window or, in some browsers, a single tab. Add your microphone and your camera, then choose how your camera looks.",
  },
  {
    title: "Record",
    text: "Your recording is saved in your browser as it happens, at up to 1080p and 30 frames a second. How long you can record depends on your free disk space and what your browser allows.",
  },
  {
    title: "Download the video",
    text: "You get an MP4, or the original video if your browser can't make one. If your browser closes first, reopen ScreenFern in the same browser to get back what was saved. This doesn't work in private windows.",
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
