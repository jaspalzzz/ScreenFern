import { pageMetadata } from "@/config/site";
import { ToolJsonLd } from "@/features/site/JsonLd";
import { TrimmerAbout } from "@/features/trimmer/TrimmerAbout";
import { VideoTrimmer } from "@/features/trimmer/VideoTrimmer";

export const metadata = pageMetadata({
  path: "/video-trimmer/",
  title: "Video trimmer: cut the start and end | ScreenFern",
  description:
    "Cut the start and end off a video in your browser, then download an MP4. Your video is never uploaded. No sign-up and no watermark.",
});

export default function VideoTrimmerPage() {
  return (
    <main className="page-width pb-16">
      <ToolJsonLd
        path="/video-trimmer/"
        name="ScreenFern Video Trimmer"
        description="Cut the start and end off MP4, MOV, or WebM videos locally in your browser and download a clean MP4 with no uploads."
        features={[
          "Drag handles or type exact Start at and End at timestamps",
          "Fast stream-copy trimming when cutting only the end of an MP4",
          "100% browser-based processing with no file uploads or watermarks",
        ]}
      />
      <VideoTrimmer />
      <TrimmerAbout />
    </main>
  );
}
