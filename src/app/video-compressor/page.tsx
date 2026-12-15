import { pageMetadata } from "@/config/site";
import { Compressor } from "@/features/compressor/Compressor";
import { CompressorAbout } from "@/features/compressor/CompressorAbout";
import { ToolJsonLd } from "@/features/site/JsonLd";

export const metadata = pageMetadata({
  path: "/video-compressor/",
  title: "Video compressor: pick the size in MB | ScreenFern",
  description:
    "Make a video small enough to email. Pick a size in MB and get an MP4 that fits, made in your browser without uploading. No sign-up and no watermark.",
});

export default function VideoCompressorPage() {
  return (
    <main className="page-width pb-16">
      <ToolJsonLd
        path="/video-compressor/"
        name="ScreenFern Video Compressor"
        description="Compress videos to an exact target size in MB locally in your browser, including an 18 MB preset for email attachments."
        features={[
          "Target exact output file size in MB including 18 MB email preset",
          "Trim before compressing for higher visual quality",
          "Runs locally in the browser with zero uploads and no watermark",
        ]}
      />
      <Compressor />
      <CompressorAbout />
    </main>
  );
}
