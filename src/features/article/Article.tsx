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
    <main className="page-width pb-16">
      <div className="border-b border-rule pt-8 pb-8">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.09em] text-fern">Last changed {updated}</p>
        <h1 className="headline text-[clamp(36px,4.8vw,60px)] leading-[0.95] tracking-[-0.015em]">{title}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{intro}</p>
        {action && (
          <a className="button-solid mt-6 inline-block bg-fern text-white" href={action.href}>
            {action.label}
          </a>
        )}
      </div>
      {children}
    </main>
  );
}

/** Text, lists and tables inside pick up their look from here. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 grid gap-x-8 gap-y-4 border-t border-rule pt-8 first-of-type:border-t-0 first-of-type:pt-0 lg:grid-cols-12">
      <h2 className="text-[22px] leading-snug font-extrabold tracking-[-0.01em] text-ink lg:col-span-4 lg:pr-4">{title}</h2>
      <div className="prose-text min-w-0 max-w-3xl text-[#22221f] lg:col-span-8">{children}</div>
    </section>
  );
}

/** A real picture of ScreenFern. `width` and `height` are its size in pixels, so that the page never jumps. */
export function Picture({ src, alt, width, height, caption }: { src: string; alt: string; width: number; height: number; caption: string }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-rule bg-white p-2">
      <img src={src} alt={alt} width={width} height={height} loading="lazy" className="h-auto w-full rounded-lg border border-rule" />
      <figcaption className="px-1 pt-2.5 pb-1 text-sm text-muted">{caption}</figcaption>
    </figure>
  );
}

/** The first cell of each row is its heading. */
export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-rule bg-white">
      <table className="w-full text-left text-[15px] leading-normal">
        <thead className="bg-surface text-xs uppercase tracking-[0.06em] text-muted">
          <tr className="border-b border-rule">
            {head.map((text) => (
              <th key={text} scope="col" className="px-4 py-3 align-bottom font-bold">
                {text}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-rule">
          {rows.map((cells, i) => (
            <tr key={i} className="align-top">
              {cells.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="px-4 py-3 font-semibold text-ink">{cell}</th>
                ) : (
                  <td key={j} className="px-4 py-3 text-muted">{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
