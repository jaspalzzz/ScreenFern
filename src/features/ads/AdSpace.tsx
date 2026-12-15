import { AD_PLACES, AD_PREVIEW, type AdPlace } from "@/config/ads";

/** Room for one ad, kept clear from the start so that the page never jumps. Nothing at all while its place is off. */
export function AdSpace({ place }: { place: AdPlace }) {
  const { unit, minHeight } = AD_PLACES[place];
  if (unit === null && !AD_PREVIEW) return null;
  return (
    <aside aria-label="Advertisement" className="mt-14 rounded-2xl border border-rule bg-surface/70 p-4">
      <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Advertisement</p>
      {/* The AdSense code for `unit` goes here once AdSense approves the site. */}
      <div className="rounded-xl bg-surface" style={{ minHeight }} />
    </aside>
  );
}
