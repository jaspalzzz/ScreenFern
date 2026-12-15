"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page-width py-16">
      <div className="ui-card max-w-2xl p-8">
        <p className="text-xs font-bold uppercase tracking-[0.09em] text-fern">Something went wrong</p>
        <h1 className="headline mt-2 text-[clamp(32px,4vw,46px)] leading-[0.95] tracking-[-0.015em]">
          This page ran into a problem
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-muted">
          Your saved recordings stay in your browser&apos;s private storage. Reload this page or return to the screen recorder to continue.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="button-solid bg-fern text-white" onClick={() => reset()}>
            Try again
          </button>
          <a href="/" className="button-line text-ink">
            Open the screen recorder
          </a>
        </div>
      </div>
    </main>
  );
}
