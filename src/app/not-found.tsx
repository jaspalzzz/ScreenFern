import type { Metadata } from "next";
import { Article, Section } from "@/features/article/Article";

export const metadata: Metadata = {
  title: "Page not found | ScreenFern",
  description: "That page is not on ScreenFern. Open the screen recorder, or pick one of the tools or guides.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Article
      title="Page not found"
      intro="There is no page at this address on ScreenFern."
      updated="15 December 2026"
      action={{ href: "/", label: "Open the screen recorder" }}
    >
      <Section title="Other tools on this site">
        <ul>
          <li><a href="/webcam-recorder/">Webcam recorder</a></li>
          <li><a href="/video-trimmer/">Video trimmer</a></li>
          <li><a href="/video-compressor/">Video compressor</a></li>
          <li><a href="/webm-to-mp4/">WebM to MP4 converter</a></li>
          <li><a href="/video-to-gif/">Video to GIF</a></li>
        </ul>
      </Section>
      <Section title="Help and guides">
        <ul>
          <li><a href="/screen-recording-no-sound/">Fix a recording with no sound</a></li>
          <li><a href="/record-zoom-teams-meeting/">Record a Zoom or Teams meeting</a></li>
          <li><a href="/record-tutorial-with-face/">Record a tutorial with your face</a></li>
          <li><a href="/how-it-works/">How ScreenFern works</a></li>
        </ul>
      </Section>
    </Article>
  );
}
