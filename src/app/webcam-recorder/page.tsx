import type { Metadata } from "next";
import { WebcamAbout } from "@/features/webcam/WebcamAbout";
import { WebcamRecorder } from "@/features/webcam/WebcamRecorder";

export const metadata: Metadata = {
  title: "Webcam recorder: see yourself first | ScreenFern",
  description:
    "Record your webcam in your browser. Check your picture and microphone first, then record, trim and download an MP4. No sign-up, no watermark, nothing uploaded.",
};

export default function WebcamRecorderPage() {
  return (
    <main className="page-width pb-16">
      <WebcamRecorder about={<WebcamAbout />} />
    </main>
  );
}
