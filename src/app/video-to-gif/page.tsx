import { pageMetadata } from "@/config/site";
import { GifAbout } from "@/features/gif/GifAbout";
import { GifMaker } from "@/features/gif/GifMaker";
import { ToolJsonLd } from "@/features/site/JsonLd";

export const metadata = pageMetadata({
  path: "/video-to-gif/",
  title: "Video to GIF: pick a part and save it | ScreenFern",
  description:
    "Turn up to 30 seconds of a video into a GIF in your browser. Your video is never uploaded. No sign-up and no watermark.",
});

export default function VideoToGifPage() {
  return (
    <main className="page-width pb-16">
      <ToolJsonLd
        path="/video-to-gif/"
        name="ScreenFern Video to GIF"
        description="Convert up to 30 seconds of a video into a looping GIF locally in your browser with configurable size and frame rate."
        features={[
          "Trim up to 30 seconds into an animated looping GIF",
          "Small (320 px), Medium (480 px), and Large (640 px) output sizes",
          "Normal (10 fps) and Smooth (20 fps) movement presets with local processing",
        ]}
      />
      <GifMaker />
      <GifAbout />
    </main>
  );
}
