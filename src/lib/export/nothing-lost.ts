import type { Conversion } from "mediabunny";

/** Some phones add a second sound track that no browser understands. Only losing all the sound, or the picture, matters. */
export function failIfAnythingIsLost(conversion: Conversion) {
  const unasked = conversion.discardedTracks.filter(({ reason }) => reason !== "discarded_by_user");
  const missing = unasked.filter(({ track }) => !conversion.utilizedTracks.some(({ type }) => type === track.type));
  const lost = missing.map((d) => `${d.track.type}: ${d.reason}`);
  if (!conversion.isValid || lost.length > 0) throw new Error(`This browser cannot make the MP4 (${lost.join(", ")})`);
}
