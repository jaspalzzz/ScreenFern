import type { Metadata } from "next";
import { GifAbout } from "@/features/gif/GifAbout";
import { GifMaker } from "@/features/gif/GifMaker";

export const metadata: Metadata = {
  title: "Video to GIF: pick a part and save it | ScreenFern",
  description:
    "Turn up to 30 seconds of a video into a GIF in your browser. Your video is never uploaded. No sign-up and no watermark.",
};

export default function VideoToGifPage() {
  return (
    <main className="page-width pb-16">
      <GifMaker />
      <GifAbout />
    </main>
  );
}
