import { pageMetadata } from "@/config/site";
import { Article, Section } from "@/features/article/Article";

export const metadata = pageMetadata({
  path: "/editorial-policy/",
  title: "Editorial and corrections policy | ScreenFern",
  description:
    "How ScreenFern tests what it says, where facts come from, what the dates mean, and how to get a mistake fixed.",
});

export default function EditorialPolicyPage() {
  return (
    <Article
      title="Editorial and corrections"
      intro="How we decide what to say, and what we do when we get it wrong."
      updated="11 December 2026"
    >
      <Section title="We try it first">
        <p>If a page says ScreenFern does something, we've done it, and automatic tests usually repeat it each time we change the site. If we couldn't test something, the page says so.</p>
        <p>Measurements come from real videos. We give the computer, browser and date so you can judge whether yours will be similar.</p>
      </Section>
      <Section title="We go to the source">
        <p>For another company's limits and settings, we use its own help pages. For which browsers can do what, we use Mozilla's documentation and caniuse.com, as well as our own tests. We link to them and say when we looked.</p>
      </Section>
      <Section title="Dates mean something">
        <p>The date on a guide changes only when its information does. We don't change it to look fresh.</p>
      </Section>
      <Section title="Money doesn't pick the words">
        <p>Nobody pays to be mentioned, and we don't earn from links. If we show ads later, advertisers won't see pages in advance or have a say in them.</p>
      </Section>
      <Section title="Corrections">
        <p>Found a mistake? <a href="/contact/">Send us the page and what's wrong</a>. We'll check it and fix it. If the mistake could have cost you a recording or given away something private, we'll say on the page what changed and when.</p>
      </Section>
    </Article>
  );
}
