import { pageMetadata } from "@/config/site";
import { AdSpace } from "@/features/ads/AdSpace";
import { Article, Picture, Section, Table } from "@/features/article/Article";
import { ArticleJsonLd } from "@/features/site/JsonLd";

export const metadata = pageMetadata({
  path: "/record-tutorial-with-face/",
  title: "How to record a tutorial with your face | ScreenFern",
  description:
    "Record your screen and camera together, then decide afterwards where your face goes. Where to put it, how to set up, and what ScreenFern can't do.",
  type: "article",
});

export default function RecordTutorialPage() {
  return (
    <Article
      title="Record a tutorial with your face in it"
      intro="Record your screen and your camera at the same time. With ScreenFern you choose where your face goes afterwards, once you can see what it covers."
      updated="11 December 2026"
      action={{ href: "/", label: "Open the screen recorder" }}
    >
      <ArticleJsonLd
        path="/record-tutorial-with-face/"
        headline="How to record a tutorial with your face"
        description="Record your screen and camera together, then decide afterwards where your face goes. Where to put it, how to set up, and what ScreenFern can't do."
        dateModified="2026-12-11"
      />
      <Section title="Set the screen up first">
        <p>Plenty of people will watch in a small window or on a phone, so make it easy to read.</p>
        <ul>
          <li><strong>Make everything bigger.</strong> In a browser, zoom in to 125% or 150% (Ctrl and +, or Command and + on a Mac).</li>
          <li><strong>Share one tab or window.</strong> Your other tabs, files and messages stay out of it.</li>
          <li><strong>Sign out, or use a spare account.</strong> Names, emails and addresses are easy to miss until someone points them out.</li>
          <li><strong>Open every page you'll need.</strong> Nobody wants to watch one load.</li>
        </ul>
      </Section>
      <Section title="Record it">
        <ol>
          <li><strong>Switch on Microphone and Camera</strong> on the <a href="/">ScreenFern recorder</a>. Add Computer sound if your tutorial plays any.</li>
          <li><strong>Press Start recording</strong> and choose what to show. You'll get a three-second countdown.</li>
          <li><strong>Say what they'll be able to do,</strong> in one sentence, while looking at the camera.</li>
          <li><strong>Say it, then click it.</strong> If you click first, people miss it.</li>
          <li><strong>Got something wrong?</strong> If it's early, start again. Later on, press Pause, go back a step and carry on from there.</li>
          <li><strong>Press Stop and save.</strong></li>
        </ol>
      </Section>
      <AdSpace place="guideMiddle" />
      <Section title="Put your face in the right place">
        <p>ScreenFern saves your camera as a separate video, so nothing is fixed yet. Watch the recording, then drag your face to wherever it covers least. You can change its shape and size, or take it off.</p>
        <Picture src="/guides/camera.webp" width={1200} height={778} alt="ScreenFern's camera settings: five shapes, four corners, four borders, a size slider and a mirror switch" caption="These settings appear after you stop recording." />
        <Table
          head={["You're showing", "Try"]}
          rows={[
            ["A website", "Bottom left. Chat buttons usually sit at the bottom right."],
            ["Slides", "Whichever corner your slides leave empty. Plan for it while making them."],
            ["Code or a document", "Top right, where lines rarely reach."],
            ["A spreadsheet", "Bottom right and small, away from the first rows and columns."],
            ["Something that fills the screen", "Small, or leave your face out."],
          ]}
        />
        <p>Holding something up with writing on it? Leave Mirror off, or the words come out backwards.</p>
      </Section>
      <Section title="Finish the video">
        <p>Drag the white handles to remove the moment before you speak and the reach for the mouse at the end. Then press Download.</p>
        <p>Putting your face on takes a little while, because every picture has to be made again. A minute of 1920 × 1080 video took 15 to 25 seconds on an M1 Mac on 10 December 2026. Older computers need longer.</p>
        <p>Too big to send? The <a href="/video-compressor/">video compressor</a> can bring it down.</p>
      </Section>
      <Section title="What it won't do">
        <ul>
          <li>Your face stays in one place for the whole video. It can't come and go.</li>
          <li>You can cut the start and the end, but not the middle.</li>
          <li>It doesn't zoom in, draw arrows or add captions.</li>
        </ul>
        <p>If you need those, record here and finish in a video editor. Only want your face? Use the <a href="/webcam-recorder/">webcam recorder</a>, which also has tips on light and sound.</p>
      </Section>
      <AdSpace place="guideEnd" />
    </Article>
  );
}
