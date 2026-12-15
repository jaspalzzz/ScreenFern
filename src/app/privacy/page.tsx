import { pageMetadata } from "@/config/site";
import { Article, Section } from "@/features/article/Article";

export const metadata = pageMetadata({
  path: "/privacy/",
  title: "Privacy | ScreenFern",
  description:
    "What ScreenFern keeps on your computer, what our hosting company can see when you visit, how advertising cookies work, and how to delete everything.",
});

export default function PrivacyPage() {
  return (
    <Article
      title="Privacy"
      intro="Your recordings and videos stay on your device. We can't see them."
      updated="15 December 2026"
    >
      <Section title="Your recordings and videos">
        <p>Recording, trimming, compressing and converting all happen in your browser. No video, picture or sound is sent to us or anyone else.</p>
        <p>Screen and webcam recordings are kept in your browser&apos;s storage until you delete them. The tools for finished videos read the file you pick, and keep the new one they make in that storage too. It&apos;s deleted the next time you open any ScreenFern page, once ten minutes have passed. On a computer you share, clear this site&apos;s data when you finish.</p>
      </Section>
      <Section title="What's kept on your device">
        <p>Besides recordings, ScreenFern remembers a few choices so you don&apos;t have to make them again:</p>
        <ul>
          <li>whether the microphone, camera and computer sound are switched on</li>
          <li>which camera and microphone you picked for the webcam recorder</li>
          <li>how your camera looks, and where you trimmed a recording</li>
        </ul>
        <p>None of this is sent to us. <strong>To delete it all,</strong> clear this site&apos;s data in your browser&apos;s settings. That deletes your recordings too.</p>
      </Section>
      <Section title="Your screen, camera and microphone">
        <p>Your browser asks before ScreenFern can use them, and shows when they&apos;re in use. You can refuse, or change your mind in your browser&apos;s settings.</p>
      </Section>
      <Section title="What others can see">
        <p>Like any website, the computers that send you our pages receive your internet address and your browser&apos;s type. Our hosting company may keep these for a short time, for security. This tells them which page you opened, but nothing about your recordings.</p>
        <p>If you email us, we get your address and whatever you write. We use it to answer you, and delete messages when they&apos;re no longer needed.</p>
        <p>Links to other sites lead to places with their own privacy rules.</p>
      </Section>
      <Section title="Advertising and cookies">
        <p>ScreenFern has no user accounts and does not run its own visitor analytics.</p>
        <p>To keep the tools free, ScreenFern uses Google AdSense on guides and finished-video tool pages, and never on the screen or webcam recorder pages. When ads are shown, third-party vendors, including Google, use cookies or similar device identifiers to serve ads based on your prior visits to ScreenFern or other websites.</p>
        <p>Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visit to ScreenFern and other sites on the internet. You have choices over how those cookies are used:</p>
        <ul>
          <li>
            You can opt out of personalised advertising in{" "}
            <a href="https://adssettings.google.com/">Google&apos;s Ads Settings</a>.
          </li>
          <li>
            You can also opt out of some third-party vendors&apos; uses of cookies for personalised advertising at{" "}
            <a href="https://www.aboutads.info/choices/">aboutads.info</a>.
          </li>
          <li>
            If you visit from the EEA, the UK or Switzerland, a consent prompt lets you choose whether to allow personalised or non-personalised ads before advertising cookies are stored, and change your choice later.
          </li>
        </ul>
        <p>Advertisers never receive your recordings, microphone, camera or chosen files.</p>
      </Section>
      <Section title="Questions">
        <p><a href="/contact/">Contact us</a> if you have questions about this policy or want us to remove an email you sent us. When this page changes, so does the date at the top.</p>
      </Section>
    </Article>
  );
}
