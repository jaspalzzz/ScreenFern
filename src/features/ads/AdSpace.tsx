import { AD_PLACES, AD_PREVIEW, type AdPlace } from "@/config/ads";

/** Room for one ad, kept clear from the start so that the page never jumps. Nothing at all while its place is off. */
export function AdSpace({ place }: { place: AdPlace }) {
  const { unit, minHeight } = AD_PLACES[place];
  if (unit === null && !AD_PREVIEW) return null;
  return (
    <aside aria-label="Advertisement" className="mt-16">
      <p className="mb-1 text-xs text-muted">Advertisement</p>
      {/* The AdSense code for `unit` goes here once AdSense approves the site. */}
      <div className="bg-surface" style={{ minHeight }} />
    </aside>
  );
}
