const PROMISES = ["Free", "No sign-up", "No watermark", "Your video never leaves your device"];

export function Promises() {
  return (
    <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
      {PROMISES.map((promise) => (
        <li key={promise} className="ui-card flex h-full items-center gap-2 px-3 py-2.5 text-[13.5px] font-semibold text-ink sm:gap-2.5 sm:px-3.5 sm:text-sm">
          <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-fern-soft text-fern sm:size-6">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" className="size-3 sm:size-3.5">
              <path d="M4 13l5 5L20 6" />
            </svg>
          </span>
          <span className="leading-snug">{promise}</span>
        </li>
      ))}
    </ul>
  );
}
