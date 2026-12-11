/** What each file tool does, drawn for the green box its page starts with. */

/** A length of video with both ends cut away. */
export function TrimPicture() {
  return (
    <svg aria-hidden="true" viewBox="0 0 380 84" className="w-[clamp(240px,28vw,380px)] overflow-visible" fill="none" stroke="#fff" strokeWidth="3">
      <path d="M66 8H2v68h64M300 8h78v68h-78" strokeDasharray="9 8" />
      <path d="M66 2h234v80H66z" fill="#fff" stroke="none" />
      <path d="M84 28v28M282 28v28" className="stroke-fern" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

/** The big video, and the small one that comes out: the page's own test, at 32 and 5 MB. */
export function CompressPicture() {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 190" className="w-[clamp(200px,22vw,300px)]">
      <path d="M2 2h296v186H2z" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="9 8" />
      <path d="M0 76h184v114H0z" fill="#fff" />
      <text x="22" y="146" className="fill-fern" fontSize="38" fontWeight="700">5 MB</text>
      <text x="282" y="46" textAnchor="end" fill="#fff" fontSize="24" fontWeight="600">32 MB</text>
    </svg>
  );
}

/** One file becoming another. */
export function ConvertPicture() {
  return (
    <svg aria-hidden="true" viewBox="0 0 330 180" className="w-[clamp(220px,24vw,330px)]" fontWeight="700" fontSize="27" textAnchor="middle">
      <path d="M2 14h76l34 34v118H2z M78 14v34h34" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      <text x="57" y="118" fill="#fff" fontSize="24">WebM</text>
      <path d="M136 90h52m-18-18l18 18-18 18" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M216 14h76l36 36v116H216z" fill="#fff" />
      <path d="M292 14v36h36" fill="none" className="stroke-fern" strokeWidth="3" />
      <text x="272" y="119" className="fill-fern">MP4</text>
    </svg>
  );
}

/** Pictures one after another, played as one. */
export function LoopPicture() {
  return (
    <svg aria-hidden="true" viewBox="0 0 270 170" className="w-[clamp(200px,20vw,270px)]" stroke="#fff" strokeWidth="3" fill="none">
      <path d="M62 8h200v116M36 26h200v116" strokeLinejoin="round" />
      <path d="M8 44h202v118H8z" fill="#fff" />
      <text x="109" y="124" textAnchor="middle" className="fill-fern" stroke="none" fontSize="62" fontWeight="800">GIF</text>
    </svg>
  );
}
