/**
 * Every place an ad could go. Give a place its AdSense unit number (and set `adsenseClient` in `src/config/site.ts`)
 * to turn it on; while that is null, it takes up no room. Keep ads away from Start, Stop, Trim and Download, where
 * they would be pressed by mistake, and never place ads on the screen recorder or webcam recorder pages.
 */
interface AdSettings {
  unit: string | null;
  /** Room kept for the ad, in pixels, so that the page never jumps. */
  minHeight: number;
}

export type AdPlace = "trimmerMiddle" | "trimmerEnd" | "converterMiddle" | "converterEnd" | "gifMiddle" | "gifEnd" | "compressorMiddle" | "compressorEnd" | "guideMiddle" | "guideEnd";

export const AD_PLACES: Record<AdPlace, AdSettings> = {
  /** Between "How it works" and "Good to know", well below the trimmer itself. */
  trimmerMiddle: { unit: null, minHeight: 280 },
  trimmerEnd: { unit: null, minHeight: 280 },
  /** The same two places on WebM to MP4. */
  converterMiddle: { unit: null, minHeight: 280 },
  converterEnd: { unit: null, minHeight: 280 },
  /** And on Video to GIF. */
  gifMiddle: { unit: null, minHeight: 280 },
  gifEnd: { unit: null, minHeight: 280 },
  /** And on the compressor. */
  compressorMiddle: { unit: null, minHeight: 280 },
  compressorEnd: { unit: null, minHeight: 280 },
  /** Between sections of every guide, and at its end. */
  guideMiddle: { unit: null, minHeight: 280 },
  guideEnd: { unit: null, minHeight: 280 },
};

/** `NEXT_PUBLIC_AD_PREVIEW=1 npm run dev` shows grey boxes in every place, to check the layout with ads in it. */
export const AD_PREVIEW = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_AD_PREVIEW === "1";
