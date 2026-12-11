import type { Metadata } from "next";
import { ConverterAbout } from "@/features/converter/ConverterAbout";
import { WebmConverter } from "@/features/converter/WebmConverter";

export const metadata: Metadata = {
  title: "WebM to MP4 converter, with no upload | ScreenFern",
  description:
    "Turn WebM videos into MP4s in your browser, one or several at a time. Nothing is uploaded, and there is no sign-up and no watermark.",
};

export default function WebmToMp4Page() {
  return (
    <main className="page-width pb-16">
      <WebmConverter />
      <ConverterAbout />
    </main>
  );
}
