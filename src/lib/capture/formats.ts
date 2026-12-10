/** In order of preference. The browser's own answer decides; nothing is assumed from its name. */
export const VIDEO_FORMATS = [
  "video/webm;codecs=avc1,opus",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
  "video/mp4;codecs=avc1,mp4a.40.2",
  "video/mp4",
] as const;

export function pickVideoFormat(
  isSupported: (mimeType: string) => boolean,
  preferred?: string,
): string | null {
  const candidates = preferred ? [preferred, ...VIDEO_FORMATS] : VIDEO_FORMATS;
  return candidates.find(isSupported) ?? null;
}

export const extensionFor = (mimeType: string) => (mimeType.startsWith("video/mp4") ? "mp4" : "webm");
