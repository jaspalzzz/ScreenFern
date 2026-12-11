import type { Metadata } from "next";
import { Article, Section } from "@/features/article/Article";

export const metadata: Metadata = {
  title: "Privacy | ScreenFern",
  description:
    "What ScreenFern keeps on your computer, what our hosting company can see when you visit, and how to delete everything.",
};

export default function PrivacyPage() {
  return (
    <Article
      title="Privacy"
      intro="Your recordings and videos stay on your device. We can't see them."
      updated="11 December 2026"
    >
      <Section title="Your recordings and videos">
        <p>Recording, trimming, compressing and converting all happen in your browser. No video, picture or sound is sent to us or anyone else.</p>
        <p>Screen and webcam recordings are kept in your browser's storage until you delete them. The tools for finished videos read the file you pick, and keep the new one they make in that storage too. It's deleted the next time you open any ScreenFern page, once ten minutes have passed. On a computer you share, clear this site's data when you finish.</p>
      </Section>
      <Section title="What's kept on your device">
        <p>Besides recordings, ScreenFern remembers a few choices so you don't have to make them again:</p>
        <ul>
          <li>whether the microphone, camera and computer sound are switched on</li>
          <li>which camera and microphone you picked for the webcam recorder</li>
          <li>how your camera looks, and where you trimmed a recording</li>
        </ul>
        <p>None of this is sent to us. <strong>To delete it all,</strong> clear this site's data in your browser's settings. That deletes your recordings too.</p>
      </Section>
      <Section title="Your screen, camera and microphone">
        <p>Your browser asks before ScreenFern can use them, and shows when they're in use. You can refuse, or change your mind in your browser's settings.</p>
      </Section>
      <Section title="What others can see">
        <p>Like any website, the computers that send you our pages receive your internet address and your browser's type. Our hosting company may keep these for a short time, for security. This tells them which page you opened, but nothing about your recordings.</p>
        <p>If you email us, we get your address and whatever you write. We use it to answer you.</p>
        <p>Links to other sites lead to places with their own privacy rules.</p>
      </Section>
      <Section title="Ads, cookies and tracking">
        <p>There are no ads, cookies, visitor statistics or accounts on ScreenFern today. Before that changes, this page will say what's new and what choices you have.</p>
      </Section>
      <Section title="Questions">
        <p><a href="/contact/">Contact us</a>. When this page changes, so does the date at the top.</p>
      </Section>
    </Article>
  );
}
