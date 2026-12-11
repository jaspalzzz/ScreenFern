/** A fern inside a play button. The same drawing as `src/app/icon.svg`. */
export function LogoMark({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="4 2 60 60" className={className}>
      <path className="fill-fern stroke-fern" strokeWidth="11" strokeLinejoin="round" d="M14 9.5 53 32 14 54.5z" />
      <path fill="#fff" d="M15 32Q23.6 27.3 25.1 15.9Q15.5 22.2 15 32zM15 32Q15.5 41.8 25.1 48.1Q23.6 36.7 15 32zM24 32Q31.3 28.3 32.2 18.9Q24.1 23.8 24 32zM24 32Q24.1 40.2 32.2 45.1Q31.3 35.7 24 32zM33 32Q38.8 29.5 39.1 22.2Q32.7 25.7 33 32zM33 32Q32.7 38.3 39.1 41.8Q38.8 34.5 33 32zM41.5 32Q45.6 30.9 45.2 26.1Q40.7 27.8 41.5 32zM41.5 32Q40.7 36.2 45.2 37.9Q45.6 33.1 41.5 32z" />
      <path fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" d="M12 32H51" />
    </svg>
  );
}
