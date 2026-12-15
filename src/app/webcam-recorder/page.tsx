import { pageMetadata } from "@/config/site";
import { ToolJsonLd } from "@/features/site/JsonLd";
import { WebcamAbout } from "@/features/webcam/WebcamAbout";
import { WebcamRecorder } from "@/features/webcam/WebcamRecorder";

export const metadata = pageMetadata({
  path: "/webcam-recorder/",
  title: "Webcam recorder: see yourself first | ScreenFern",
  description:
    "Record your webcam in your browser. Check your picture and microphone first, then record, trim and download an MP4. No sign-up, no watermark, nothing uploaded.",
});

export default function WebcamRecorderPage() {
  return (
    <main className="page-width pb-16">
      <ToolJsonLd
        path="/webcam-recorder/"
        name="ScreenFern Webcam Recorder"
        description="Record your webcam and microphone in your browser with live preview, audio level meter, trimming, and local MP4 download."
        features={[
          "Live camera preview and microphone level check before recording",
          "Continuous local saving to private browser storage",
          "Trim start and end and export MP4 with no watermark or uploads",
        ]}
      />
      <WebcamRecorder about={<WebcamAbout />} />
    </main>
  );
}
