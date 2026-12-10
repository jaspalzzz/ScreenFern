import type { ReactNode } from "react";

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="mb-6 max-w-3xl border-l-4 border-ink bg-surface px-4 py-3 text-[15px] leading-normal text-ink">
      {children}
    </div>
  );
}
