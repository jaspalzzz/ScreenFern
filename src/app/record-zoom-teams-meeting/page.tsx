import { pageMetadata } from "@/config/site";
import { AdSpace } from "@/features/ads/AdSpace";
import { Article, Picture, Section, Table } from "@/features/article/Article";
import { ArticleJsonLd } from "@/features/site/JsonLd";

export const metadata = pageMetadata({
  path: "/record-zoom-teams-meeting/",
  title: "How to record a Zoom or Teams meeting | ScreenFern",
  description:
    "Record a meeting from your browser, with everyone's voices and your own. What to share, what to ask first, and the mistake that records you while muted.",
  type: "article",
});

export default function RecordMeetingPage() {
  return (
    <Article
      title="Record a Zoom or Teams meeting"
      intro="If everyone agrees, you can record a meeting that's open in your browser: the picture, the other voices and your own. The video stays on your computer."
      updated="15 December 2026"
    >
      <ArticleJsonLd
        path="/record-zoom-teams-meeting/"
        headline="How to record a Zoom or Teams meeting"
        description="Record a meeting from your browser, with everyone's voices and your own. What to share, what to ask first, and the mistake that records you while muted."
        dateModified="2026-12-15"
      />
      <Section title="Ask everyone first">
        <p>
          When you use the record button in Zoom or Teams, people in the meeting are shown that it's on. ScreenFern shows them nothing, so <strong>you have to tell them yourself</strong>.
        </p>
        <p>
          Say it at the start and wait for a yes. Microsoft's advice is that you{" "}
          <a href="https://support.microsoft.com/en-us/teams/meetings/start-stop-and-find-meeting-recordings-in-microsoft-teams">may need everyone's permission</a>, depending on where you are. If anyone says no, or the host has turned recording off on purpose, don't record.
        </p>
      </Section>
      <Section title="Can you use their button instead?">
        <p>If you're allowed to, do. It tells everyone for you.</p>
        <Table
          head={["Meeting", "Who can press record"]}
          rows={[
            [
              "Zoom",
              <>
                The host, or someone the host allows. <a href="https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063640">Free accounts can too</a>, in the Zoom app on a computer.
              </>,
            ],
            [
              "Teams at work or school",
              <>
                People whose organisation has switched it on and pays for a plan that includes it. <a href="https://support.microsoft.com/en-us/teams/meetings/start-stop-and-find-meeting-recordings-in-microsoft-teams">Guests and people from outside can't</a>.
              </>,
            ],
            [
              "Teams at home",
              <>
                Anyone in the meeting with <a href="https://support.microsoft.com/en-us/office/manage-meeting-and-call-recordings-in-microsoft-teams-free-85d16331-2669-426e-b12a-02aefe6f5308">Microsoft 365 Personal, Family or Premium</a>.
              </>,
            ],
          ]}
        />
        <p>Checked 11 December 2026.</p>
      </Section>
      <AdSpace place="guideMiddle" />
      <Section title="Record it with ScreenFern">
        <p>Use Chrome or Edge on a computer, and run the twenty-second test below before an important call so you can confirm both voices are captured cleanly.</p>
        <ol>
          <li>
            <strong>Join in the browser, not the app.</strong> Zoom's is at <a href="https://app.zoom.us/wc/">app.zoom.us/wc</a>. For Teams, open the invitation link and choose to continue in the browser.
          </li>
          <li>
            <strong>Open <a href="/">ScreenFern</a> in a second tab.</strong> Leave Microphone and Computer sound switched on. Press Start recording.
          </li>
          <li>
            <strong>Choose the meeting's tab.</strong> In Chrome's window, pick the tab and turn on the switch for its sound. If you miss the switch, ScreenFern stops and tells you before it records anything.
          </li>
          <li>
            <strong>Go back to the meeting.</strong> Keep the ScreenFern tab open behind it.
          </li>
          <li>
            <strong>Press Stop and save.</strong> Then cut off the hellos and goodbyes, and download the MP4.
          </li>
        </ol>
        <Picture src="/guides/start.webp" width={1612} height={582} alt="ScreenFern's start screen, with Microphone and Computer sound switched on and Camera off" caption="Your microphone is you. Computer sound is everyone else." />
      </Section>
      <Section title="What catches people out">
        <h3>Mute doesn't mute ScreenFern</h3>
        <p>The mute button only stops the meeting from hearing you. ScreenFern listens to your microphone separately, so whatever you say on mute is still recorded. Press Pause in ScreenFern if you need a private word.</p>
        <h3>Speakers can cause an echo</h3>
        <p>Through speakers, other people's voices can be recorded twice: once from the tab and again through your microphone. Headphones stop that.</p>
        <h3>Closing the meeting's tab ends the recording</h3>
        <p>What you'd recorded is saved. But if the host moves everyone to another meeting link, start a new recording for it.</p>
        <h3>Your notifications are safer</h3>
        <p>Sharing one tab leaves out everything else on your screen, including messages that pop up.</p>
      </Section>
      <Section title="If it has to be the app">
        <p>
          Share the app&apos;s window or your whole screen. Whether you get the other voices depends on your browser and operating system, so look for a sound switch in the sharing window. ScreenFern warns you before recording if it isn&apos;t receiving computer sound.
        </p>
      </Section>
      <Section title="Try it for twenty seconds">
        <p>
          Zoom has a <a href="https://zoom.us/test">test meeting</a> you can join alone. Record a little, say something, and play it back. If a voice is missing, see <a href="/screen-recording-no-sound/">why a recording has no sound</a>.
        </p>
        <p>
          Long meetings take room on your computer. Our two-hour test in Chrome on a Mac, in December 2026, made an MP4 of 596 MB. A busy screen can take more.
        </p>
      </Section>
      <AdSpace place="guideEnd" />
    </Article>
  );
}
