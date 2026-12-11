import type { Metadata } from "next";
import { Compressor } from "@/features/compressor/Compressor";
import { CompressorAbout } from "@/features/compressor/CompressorAbout";

export const metadata: Metadata = {
  title: "Video compressor: pick the size in MB | ScreenFern",
  description:
    "Make a video small enough to email. Pick a size in MB and get an MP4 that fits, made in your browser without uploading. No sign-up and no watermark.",
};

export default function VideoCompressorPage() {
  return (
    <main className="page-width pb-16">
      <Compressor />
      <CompressorAbout />
    </main>
  );
}
