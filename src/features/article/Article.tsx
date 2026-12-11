import type { ReactNode } from "react";

interface ArticleProps {
  title: string;
  /** What the page gives the reader, in a sentence or two. */
  intro: ReactNode;
  /** When the words last really changed. */
  updated: string;
  /** A big button under the introduction. */
  action?: { href: string; label: string };
  children: ReactNode;
}

/** A page for reading: each section's heading sits beside its text on a computer, above it on a phone. */
export function Article({ title, intro, updated, action, children }: ArticleProps) {
  return (
    <main className="page-width pb-20">
      <h1 className="headline mt-8 text-[clamp(38px,5vw,68px)] leading-[0.95] tracking-[-0.01em]">{title}</h1>
      <p className="mt-5 max-w-3xl text-xl leading-normal">{intro}</p>
      {action && (
        <a className="button-solid mt-6 inline-block bg-fern text-white" href={action.href}>
          {action.label}
        </a>
      )}
      <p className="mt-5 text-sm text-muted">Last changed {updated}</p>
      {children}
    </main>
  );
}

/** Text, lists and tables inside pick up their look from here. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 grid gap-x-6 gap-y-4 border-t-2 border-ink pt-4 lg:grid-cols-12">
      <h2 className="text-[26px] leading-tight font-bold lg:col-span-4 lg:pr-6">{title}</h2>
      <div className="prose-text min-w-0 max-w-3xl lg:col-span-8">{children}</div>
    </section>
  );
}

/** A real picture of ScreenFern. `width` and `height` are its size in pixels, so that the page never jumps. */
export function Picture({ src, alt, width, height, caption }: { src: string; alt: string; width: number; height: number; caption: string }) {
  return (
    <figure>
      <img src={src} alt={alt} width={width} height={height} loading="lazy" className="h-auto w-full border border-rule" />
      <figcaption className="mt-2 text-sm text-muted">{caption}</figcaption>
    </figure>
  );
}

/** The first cell of each row is its heading. */
export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <table className="w-full text-left text-[15px] leading-normal">
      <thead>
        <tr className="border-b-2 border-ink">
          {head.map((text) => (
            <th key={text} scope="col" className="py-2 pr-4 align-bottom font-bold">
              {text}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((cells, i) => (
          <tr key={i} className="border-b border-rule align-top">
            {cells.map((cell, j) =>
              j === 0 ? (
                <th key={j} scope="row" className="py-2.5 pr-4 font-semibold">{cell}</th>
              ) : (
                <td key={j} className="py-2.5 pr-4">{cell}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
