import { pageMetadata } from "@/config/site";
import { Article, Section } from "@/features/article/Article";

export const metadata = pageMetadata({
  path: "/terms/",
  title: "Terms of use | ScreenFern",
  description:
    "The rules for using ScreenFern: it's free, your recordings are yours, get permission to record others, and keep copies of what matters.",
});

export default function TermsPage() {
  return (
    <Article
      title="Terms of use"
      intro="By using ScreenFern, you agree to this page."
      updated="11 December 2026"
    >
      <Section title="What you can do">
        <p>Use ScreenFern for free, for yourself or for work. You don't need an account.</p>
        <p>Whatever you record is yours, as far as we're concerned. We claim no rights over it, and you don't have to mention us.</p>
      </Section>
      <Section title="What you're responsible for">
        <ul>
          <li><strong>Permission.</strong> Other people's voices, faces and screens may need their agreement. Rules differ between places, so check yours.</li>
          <li><strong>Other people's work.</strong> Recording a film, song or course doesn't give you the right to share it.</li>
          <li><strong>Keeping copies.</strong> Download recordings that matter to you, and check that they play.</li>
        </ul>
      </Section>
      <Section title="What you mustn't do">
        <p>Don't use ScreenFern to record people secretly, break the law or harm anyone. Don't try to break the site, or pass it off as your own.</p>
      </Section>
      <Section title="What we don't promise">
        <p>We work hard on ScreenFern, but we provide it as it is. Browsers change, computers fill up and things go wrong. We can't promise that it will always be available, suit your purpose or save every recording.</p>
        <p>As far as the law allows, we aren't responsible for what you lose by using it, including lost recordings. Nothing here takes away rights that the law says you can't give up.</p>
      </Section>
      <Section title="Changes">
        <p>We may change ScreenFern or these terms. The date at the top shows when this page last changed. If you don't agree with a change, stop using the site.</p>
        <p>Questions? <a href="/contact/">Contact us</a>.</p>
      </Section>
    </Article>
  );
}
