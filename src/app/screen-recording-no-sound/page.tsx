import { pageMetadata } from "@/config/site";
import { AdSpace } from "@/features/ads/AdSpace";
import { Article, Picture, Section, Table } from "@/features/article/Article";
import { ArticleJsonLd } from "@/features/site/JsonLd";

export const metadata = pageMetadata({
  path: "/screen-recording-no-sound/",
  title: "Screen recording has no sound? How to fix it | ScreenFern",
  description:
    "Find out which sound is missing from your screen recording, your voice or your computer, and fix it before you record again.",
  type: "article",
});

export default function NoSoundPage() {
  return (
    <Article
      title="Screen recording with no sound"
      intro="Your voice and your computer's sound are recorded separately, and go wrong for different reasons. Work out which one is missing, then go to that part."
      updated="11 December 2026"
      action={{ href: "/", label: "Test it on the recorder" }}
    >
      <ArticleJsonLd
        path="/screen-recording-no-sound/"
        headline="Screen recording has no sound? How to fix it"
        description="Find out which sound is missing from your screen recording, your voice or your computer, and fix it before you record again."
        dateModified="2026-12-11"
      />
      <Section title="Can you get it back?">
        <p>Usually not. If the sound was never recorded, there's nothing in the file to bring back. Check that it's really missing first:</p>
        <ul>
          <li>Is the video muted? Look for the speaker button on the player.</li>
          <li>Does another video play with sound? If not, the problem is your speakers or headphones.</li>
          <li>Does it play in a browser but not in some app? That app may not support the file. <a href="/webm-to-mp4/">Turning a WebM into an MP4</a> often fixes that.</li>
        </ul>
      </Section>
      <Section title="Your computer's sound is missing">
        <p>This is the sound of a video, a game or the other people in a call. Your browser decides whether it can be recorded, and that depends on what you share.</p>
        <Table
          head={["What you use", "What to expect"]}
          rows={[
            ["A tab, in Chrome", "Its sound is recorded if you turn on the switch. We tested this on a Mac on 10 December 2026."],
            ["A window or whole screen, in Chrome or Edge", "Depends on your computer. If the sharing window has no sound switch, share a tab."],
            ["Firefox or Safari", <><a href="https://caniuse.com/mdn-api_mediadevices_getdisplaymedia_audio_capture_support">No computer sound</a>, whatever you share. Use Chrome or Edge. Checked 11 December 2026.</>],
          ]}
        />
        <p>The switch is easy to miss. It's in the window your browser opens when you press Start recording, after you pick a tab. If you leave it off, ScreenFern shows you this and waits:</p>
        <Picture src="/guides/no-sound.webp" width={1612} height={614} alt="ScreenFern's warning: Your computer's sound isn't being shared, with three steps to fix it and buttons to choose again or record without it" caption="Press Choose again and turn on the sound switch." />
      </Section>
      <AdSpace place="guideMiddle" />
      <Section title="Your voice is missing">
        <p>Go down this list until it works.</p>
        <ol>
          <li><strong>Check that Microphone is on</strong> in ScreenFern before you start.</li>
          <li><strong>Look for a mute button</strong> on your headset, its cable or your keyboard.</li>
          <li><strong>Make sure your browser picks the right one.</strong> ScreenFern records your browser's default microphone. In Chrome, open <a href="https://support.google.com/chrome/answer/2693767">Settings, Privacy and security, Site settings, Microphone</a> and choose yours at the top.</li>
          <li><strong>Let the site use it.</strong> On the same Chrome page, check that ScreenFern isn't in the blocked list.</li>
          <li><strong>Let the browser use it.</strong> On a Mac, open <a href="https://support.apple.com/guide/mac-help/mchla1b1e1fe/mac">System Settings, Privacy &amp; Security, Microphone</a>, and switch on your browser. On Windows 11, open <a href="https://support.microsoft.com/en-us/windows/windows-camera-microphone-and-privacy-a83257bc-e990-d54a-d212-b5e41beba857">Settings, Privacy &amp; security, Microphone</a>. Switch on "Let desktop apps access your microphone". Then close and reopen your browser.</li>
        </ol>
        <p>While you record, ScreenFern shows "On, but nothing heard yet" beside Microphone until it hears something. If it still says that after you've spoken, stop and fix it.</p>
      </Section>
      <Section title="It stopped halfway">
        <p>A headset that runs flat or comes unplugged takes its microphone with it. ScreenFern warns you and carries on recording the screen, but plugging the headset back in won't bring your voice back. Stop, then start a new recording.</p>
      </Section>
      <Section title="Check before anything important">
        <p>Record ten seconds. Play something on the tab you're sharing, talk over it, then listen back with headphones. You should hear both.</p>
        <p>For a meeting, read <a href="/record-zoom-teams-meeting/">how to record Zoom or Teams</a> as well: your mute button there doesn't do what you'd expect.</p>
      </Section>
      <AdSpace place="guideEnd" />
    </Article>
  );
}
