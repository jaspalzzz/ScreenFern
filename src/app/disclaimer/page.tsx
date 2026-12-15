import { pageMetadata } from "@/config/site";
import { Article, Section } from "@/features/article/Article";

export const metadata = pageMetadata({
  path: "/disclaimer/",
  title: "Disclaimer | ScreenFern",
  description:
    "ScreenFern is independent of Zoom, Microsoft, Google and the other companies it mentions. What our guides and measurements can and can't tell you.",
});

export default function DisclaimerPage() {
  return (
    <Article
      title="Disclaimer"
      intro="What you can expect from what you read here."
      updated="11 December 2026"
    >
      <Section title="We're independent">
        <p>ScreenFern isn't connected to, or approved by, Zoom, Microsoft, Google, Apple, Mozilla, Yahoo or any other company named on this site. Product names belong to their owners. We mention them only to explain how to use ScreenFern with them.</p>
      </Section>
      <Section title="Our guides aren't legal advice">
        <p>When we say to ask before recording someone, it's because that's fair, and because many places have laws about it. We don't know the rules where you live. If it matters, ask someone qualified.</p>
      </Section>
      <Section title="Your results will differ">
        <p>The speeds and sizes on our pages are real, from the computer and date given. Your computer, browser and video are different, so use them as a rough guide.</p>
      </Section>
      <Section title="Other companies change things">
        <p>We link to the official page for a limit or a setting where we can, and say when we checked. If that page now says something else, believe that page, and <a href="/contact/">let us know</a>.</p>
      </Section>
    </Article>
  );
}
