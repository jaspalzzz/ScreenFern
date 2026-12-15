import type { ReactNode } from "react";

const HEADING = "subhead max-w-4xl";

/** A part of a page, under a big heading. */
export function Talk({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-16 max-md:mt-12">
      <h2 id={id} className={HEADING}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** What to do, in order, presented as numbered cards. */
export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="mt-6 grid gap-5 md:grid-cols-3">
      {steps.map(({ title, text }, index) => (
        <li key={title} className="ui-card p-6">
          <span aria-hidden="true" className="text-xs font-extrabold tracking-[0.12em] text-fern">
            STEP {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-2 text-lg font-bold tracking-[-0.01em] text-ink">{title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Short pieces that can be read in any order, arranged in a clean two-column grid. */
export function Notes({ notes }: { notes: { title: string; text: ReactNode }[] }) {
  return (
    <ul className="mt-6 grid gap-5 md:grid-cols-2">
      {notes.map(({ title, text }) => (
        <li key={title} className="ui-card p-6 text-[15.5px] leading-relaxed">
          <h3 className="mb-1.5 text-lg font-bold tracking-[-0.01em] text-ink">{title}</h3>
          <p className="text-muted">{text}</p>
        </li>
      ))}
    </ul>
  );
}
