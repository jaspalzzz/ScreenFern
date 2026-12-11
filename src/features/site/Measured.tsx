import type { ReactNode } from "react";
import { Talk } from "./Talk";

interface MeasuredProps {
  heading: string;
  rows: { label: string; value: string }[];
  children: ReactNode;
}

/** What happened when we tried it, with a real file. */
export function Measured({ heading, rows, children }: MeasuredProps) {
  return (
    <Talk id="measured" title={heading}>
      <div className="mt-6 grid gap-x-16 gap-y-6 md:grid-cols-2">
        <p className="max-w-xl text-[17px] leading-relaxed">{children}</p>
        <dl className="text-[17px]">
          {rows.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-6 border-b border-rule py-2.5 first:pt-0">
              <dt>{label}</dt>
              <dd className="text-right font-bold whitespace-nowrap tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Talk>
  );
}
