import { pageMetadata } from "@/config/site";
import { Article, Section, Table } from "@/features/article/Article";
import { ArticleJsonLd } from "@/features/site/JsonLd";

export const metadata = pageMetadata({
  path: "/how-it-works/",
  title: "How it works: where recordings are kept | ScreenFern",
  description:
    "Where your recordings are kept, what happens when you press Start and Download, which browsers we've tested, and what ScreenFern can't do.",
  type: "article",
});

export default function HowItWorksPage() {
  return (
    <Article
      title="How ScreenFern works"
      intro="ScreenFern is a web page that records your screen using your own browser. There's nothing to install, and your video isn't sent to us."
      updated="15 December 2026"
    >
      <ArticleJsonLd
        path="/how-it-works/"
        headline="How ScreenFern works: where recordings are kept"
        description="Where your recordings are kept, what happens when you press Start and Download, which browsers we've tested, and what ScreenFern can't do."
        dateModified="2026-12-15"
      />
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
      <Section title="Browser support">
        <Table
          head={["Browser", "What works"]}
          rows={[
            ["Chrome & Edge (Desktop)", "Screen, microphone, camera, tab audio, and every video tool on this site (verified end-to-end in Chrome on macOS, including a two-hour recording)."],
            ["Firefox (Desktop)", <>Screen, microphone, and downloading an MP4. Firefox <a href="https://caniuse.com/mdn-api_mediadevices_getdisplaymedia_audio_capture_support">does not support capturing computer sound</a>.</>],
            ["Safari (macOS)", <>Screen and microphone capture via <a href="https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia#browser_compatibility">getDisplayMedia</a>, without computer/tab sound capture.</>],
            ["Phones & Tablets", <><a href="https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia#browser_compatibility">Android browsers can&apos;t</a> record the screen from a web page, and iOS support is limited. Use a laptop or desktop for screen recording.</>],
          ]}
        />
        <p>Verified in Chrome 158 and Firefox 159 on an M1 Mac, with API compatibility checked on MDN and caniuse.com on 15 December 2026.</p>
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
