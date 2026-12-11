import type { Metadata } from "next";
import { SITE } from "@/config/site";
import { Article, Section } from "@/features/article/Article";

export const metadata: Metadata = {
  title: "About us and how we pay our way | ScreenFern",
  description:
    "Why ScreenFern exists, who runs it, how it pays its way, and why your recordings stay on your computer.",
};

export default function AboutPage() {
  return (
    <Article
      title="About ScreenFern"
      intro="ScreenFern is a free screen recorder that works in your browser. Press Start, choose what to show, and get a video you can send."
      updated="11 December 2026"
    >
      <Section title="Why we made it">
        <p>Recording a screen should take a minute. Too often it means installing something, making an account, or finding a logo across your video at the end. And if the browser closes halfway, the whole thing can be gone.</p>
        <p>So ScreenFern has no sign-up and no watermark, and it saves while you record.</p>
      </Section>
      <Section title="Why your video stays with you">
        <p>Screen recordings show things people never meant to share: messages, names, bank balances. The safest place for yours is your own computer, so that's where it's made and kept. We have nowhere to receive it. <a href="/how-it-works/">How ScreenFern works</a> explains more.</p>
      </Section>
      <Section title="How it pays its way">
        <p>It's free, and there's no paid version. There are no ads yet. Later we plan to show some on guides and on tools for finished videos, but never on the screen or webcam recorder.</p>
      </Section>
      <Section title="What we promise about our claims">
        <p>When a page says something works, we've tried it. Where we haven't, it says so. See our <a href="/editorial-policy/">editorial and corrections policy</a>.</p>
      </Section>
      {SITE.owner && (
        <Section title="Who runs it">
          <p>ScreenFern is run by {SITE.owner}. <a href="/contact/">Get in touch</a>.</p>
        </Section>
      )}
    </Article>
  );
}
