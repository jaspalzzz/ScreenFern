import { pageMetadata } from "@/config/site";
import { HowItWorks } from "@/features/recorder/HowItWorks";
import { Recorder } from "@/features/recorder/Recorder";
import { ToolJsonLd } from "@/features/site/JsonLd";

export const metadata = pageMetadata({
  path: "/",
  title: "ScreenFern: free screen recorder that saves as you go",
  description:
    "Free screen recorder for your browser. Record your screen, voice and camera, then trim and download an MP4. No sign-up and no watermark.",
});

export default function HomePage() {
  return (
    <main className="page-width pb-16">
      <ToolJsonLd
        path="/"
        name="ScreenFern Screen Recorder"
        description="Free browser-based screen recorder that captures screen, microphone, computer sound, and movable camera overlay while saving locally as you go."
        features={[
          "Record screen, window, or browser tab up to 1080p at 30 fps",
          "Capture microphone and browser tab audio",
          "Movable camera overlay positioned after recording",
          "Continuous local saving to private browser storage (OPFS)",
          "Trim start and end and export H.264/AAC MP4 with no watermark",
        ]}
      />
      <Recorder about={<HowItWorks />} />
    </main>
  );
}
