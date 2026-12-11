import type { Metadata } from "next";
import { TrimmerAbout } from "@/features/trimmer/TrimmerAbout";
import { VideoTrimmer } from "@/features/trimmer/VideoTrimmer";

export const metadata: Metadata = {
  title: "Video trimmer: cut the start and end | ScreenFern",
  description:
    "Cut the start and end off a video in your browser, then download an MP4. Your video is never uploaded. No sign-up and no watermark.",
};

export default function VideoTrimmerPage() {
  return (
    <main className="page-width pb-16">
      <VideoTrimmer />
      <TrimmerAbout />
    </main>
  );
}
