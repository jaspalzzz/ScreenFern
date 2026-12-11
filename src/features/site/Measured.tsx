import type { ReactNode } from "react";

interface MeasuredProps {
  heading: string;
  rows: { label: string; value: string }[];
  children: ReactNode;
}

/** What happened when we tried it, with a real file. */
export function Measured({ heading, rows, children }: MeasuredProps) {
  return (
    <section aria-labelledby="measured" className="mt-16 grid gap-6 border-t-2 border-ink pt-3.5 md:grid-cols-2">
      <div>
        <h2 id="measured" className="mb-1.5 text-xl font-bold">
          {heading}
        </h2>
        <p className="max-w-xl leading-normal text-muted">{children}</p>
      </div>
      <dl>
        {rows.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-6 border-b border-rule py-2.5 first:pt-0">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
