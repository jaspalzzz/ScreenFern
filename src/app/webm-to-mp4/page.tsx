import { pageMetadata } from "@/config/site";
import { ConverterAbout } from "@/features/converter/ConverterAbout";
import { WebmConverter } from "@/features/converter/WebmConverter";
import { ToolJsonLd } from "@/features/site/JsonLd";

export const metadata = pageMetadata({
  path: "/webm-to-mp4/",
  title: "WebM to MP4 converter, with no upload | ScreenFern",
  description:
    "Turn WebM videos into MP4s in your browser, one or several at a time. Nothing is uploaded, and there is no sign-up and no watermark.",
});

export default function WebmToMp4Page() {
  return (
    <main className="page-width pb-16">
      <ToolJsonLd
        path="/webm-to-mp4/"
        name="ScreenFern WebM to MP4 Converter"
        description="Convert one or multiple WebM videos into widely compatible H.264/AAC MP4 files directly in your browser without uploading."
        features={[
          "Batch convert one or multiple WebM files sequentially",
          "Outputs H.264 video and AAC audio MP4 compatible with iPhone and desktop apps",
          "Runs locally in the browser with no uploads and no watermark",
        ]}
      />
      <WebmConverter />
      <ConverterAbout />
    </main>
  );
}
