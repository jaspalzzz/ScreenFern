import type { Metadata } from "next";
import { Article, Section, Table } from "@/features/article/Article";

export const metadata: Metadata = {
  title: "How it works: where recordings are kept | ScreenFern",
  description:
    "Where your recordings are kept, what happens when you press Start and Download, which browsers we've tested, and what ScreenFern can't do.",
};

export default function HowItWorksPage() {
  return (
    <Article
      title="How ScreenFern works"
      intro="ScreenFern is a web page that records your screen using your own browser. There's nothing to install, and your video isn't sent to us."
      updated="11 December 2026"
    >
      <Section title="When you press Start">
        <p>Your browser, not ScreenFern, shows the list of things you can share. We can't see that list, and nothing is recorded until you choose from it.</p>
        <p>Your screen, at up to 1920 × 1080 and 30 pictures a second, is saved about once a second. Your camera, if it's on, is saved as its own video. That's why you can move it or hide it later.</p>
      </Section>
      <Section title="Where your recording is kept">
        <p>In private storage that your browser sets aside for ScreenFern on your computer. Other websites can't read it, and neither can we. It also means:</p>
        <ul>
          <li>You'll only find a recording in the browser and on the computer that made it.</li>
          <li><strong>Clearing your browser's data for this site deletes it.</strong> Download anything you want to keep.</li>
          <li>Private windows forget it when you close them.</li>
          <li>It takes up room, and <a href="https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria">browsers limit how much</a>. Safari may also clear it if you don't come back for a while.</li>
        </ul>
        <p>If your browser closes while you're recording, open ScreenFern again in the same one. You can usually get back what was saved.</p>
      </Section>
      <Section title="When you press Download">
        <p>Your browser makes an MP4 on your computer. If the screen was recorded in the right format and you haven't changed anything, it's simply copied across, which takes moments. Trimming or adding your camera can mean making each picture again, which takes longer.</p>
        <p>Trimming, compressing, converting and making GIFs work the same way. They read your file and make a new one, and leave the original alone.</p>
      </Section>
      <Section title="What we've tested">
        <Table
          head={["Browser", "What worked"]}
          rows={[
            ["Chrome 158 on a Mac", "Screen, microphone, camera and a tab's sound; a two-hour recording; every tool on this site"],
            ["Firefox 159 on a Mac", "Screen and microphone, and downloading an MP4. It can't record computer sound."],
            ["Edge, Safari, Windows", "Not tested yet"],
            ["Phones", <>Not tested yet. <a href="https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia#browser_compatibility">Android browsers can't</a> record the screen from a web page. Newer iPhones may be able to. Checked 11 December 2026.</>],
          ]}
        />
        <p>Tested 10 and 11 December 2026, on an M1 Mac.</p>
      </Section>
      <Section title="What it doesn't do">
        <ul>
          <li>Record the screen on Android phones and tablets.</li>
          <li>Cut a piece out of the middle of a video.</li>
          <li>Give you a link to share. You get a file, and send it how you like.</li>
        </ul>
      </Section>
    </Article>
  );
}
