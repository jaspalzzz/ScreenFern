const PROMISES = ["Free", "No sign-up", "No watermark", "Your video never leaves your device"];

export function Promises() {
  return (
    <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-1.5">
      {PROMISES.map((promise) => (
        <li key={promise} className="flex items-center gap-2">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" className="size-4 text-fern">
            <path d="M4 13l5 5L20 6" />
          </svg>
          {promise}
        </li>
      ))}
    </ul>
  );
}
