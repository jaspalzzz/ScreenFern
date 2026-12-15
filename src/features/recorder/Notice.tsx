import type { ReactNode } from "react";

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="mb-6 max-w-3xl rounded-xl border border-rule border-l-4 border-l-ink bg-white px-4 py-3 text-[15px] leading-normal text-ink shadow-xs">
      {children}
    </div>
  );
}
