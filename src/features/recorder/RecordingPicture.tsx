const STRIP_PIECES = 30;

/** Shows what a recording is: a screen, a face in the corner, and a bar filling as it is saved. */
export function RecordingPicture() {
  return (
    <div aria-hidden="true" className="max-lg:hidden">
      <div className="relative aspect-[16/8.6] border-2 border-white bg-white p-6 text-ink">
        <p className="headline text-[34px] leading-none">Your screen</p>
        <div className="mt-4 h-2.5 w-3/5 bg-rule" />
        <div className="mt-2 h-2.5 w-2/3 bg-rule" />
        <div className="mt-2 h-2.5 w-2/5 bg-rule" />
        <svg viewBox="0 0 100 100" className="absolute right-4 bottom-4 size-[84px]">
          <clipPath id="picture-face">
            <circle cx="50" cy="50" r="50" />
          </clipPath>
          <g clipPath="url(#picture-face)">
            <rect width="100" height="100" fill="#e7cdb5" />
            <ellipse cx="50" cy="102" rx="40" ry="36" className="fill-fern" />
            <circle cx="50" cy="42" r="22" fill="#6d4632" />
            <path d="M28 46a22 22 0 0 0 44 0q-22-12-44 0z" fill="#a8744f" />
          </g>
        </svg>
      </div>
      <div className="relative mt-3">
        <Strip className="bg-white/25" />
        <div className="strip-fill absolute inset-0">
          <Strip className="bg-white" />
        </div>
      </div>
    </div>
  );
}

function Strip({ className }: { className: string }) {
  return (
    <div className="grid grid-cols-[repeat(30,minmax(0,1fr))] gap-0.5">
      {Array.from({ length: STRIP_PIECES }, (_, i) => (
        <span key={i} className={`h-3.5 ${className}`} />
      ))}
    </div>
  );
}
