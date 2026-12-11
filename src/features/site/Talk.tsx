import type { ReactNode } from "react";

const HEADING = "subhead max-w-4xl";

/** A part of a page, under a big heading. */
export function Talk({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-20 max-md:mt-14">
      <h2 id={id} className={HEADING}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** What to do, in order, read as one piece of writing. */
export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="mt-6 max-w-4xl list-decimal space-y-4 pl-[1.3em] marker:font-bold marker:text-fern text-[clamp(18px,1.7vw,21px)] leading-normal">
      {steps.map(({ title, text }) => (
        <li key={title}>
          <h3 className="inline font-bold text-fern">{title}.</h3> {text}
        </li>
      ))}
    </ol>
  );
}

/** Short pieces that can be read in any order, flowing down one column and into the next. */
export function Notes({ notes }: { notes: { title: string; text: ReactNode }[] }) {
  return (
    <ul className="mt-7 gap-x-16 md:columns-2">
      {notes.map(({ title, text }) => (
        <li key={title} className="mb-7 max-w-xl break-inside-avoid text-[17px] leading-relaxed">
          <h3 className="mb-1 text-xl font-bold tracking-[-0.01em]">{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ul>
  );
}
