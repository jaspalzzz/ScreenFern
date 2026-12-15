import type { ReactNode } from "react";

interface MeasuredProps {
  heading: string;
  rows: { label: string; value: string }[];
  children: ReactNode;
}

/** What happened when we tried it, with a real file. */
export function Measured({ heading, rows, children }: MeasuredProps) {
  return (
    <section aria-labelledby="measured" className="ui-card mt-16 grid gap-x-12 gap-y-6 p-6 max-md:mt-12 sm:p-8 md:grid-cols-2">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.09em] text-fern">Real measurement</p>
        <h2 id="measured" className="subhead mt-2">
          {heading}
        </h2>
        <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-muted">{children}</p>
      </div>
      <dl className="self-center divide-y divide-rule text-[15.5px]">
        {rows.map(({ label, value }, index) => (
          <div key={label} className="flex justify-between gap-6 py-3 first:pt-0 last:pb-0">
            <dt className="text-muted">{label}</dt>
            <dd className={`text-right font-bold whitespace-nowrap tabular-nums ${index === 1 ? "text-fern" : "text-ink"}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
