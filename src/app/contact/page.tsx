import { SITE, pageMetadata } from "@/config/site";
import { Article, Section } from "@/features/article/Article";

export const metadata = pageMetadata({
  path: "/contact/",
  title: "Contact us | ScreenFern",
  description:
    "How to reach ScreenFern about a problem, a mistake on a page, privacy questions or anything else, and what to include so we can help.",
});

export default function ContactPage() {
  return (
    <Article
      title="Contact us"
      intro="Something broken, wrong or missing? Tell us."
      updated="15 December 2026"
    >
      {SITE.email && (
        <Section title="Email">
          <p>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </p>
        </Section>
      )}
      <Section title="If something isn't working">
        <p>Please tell us:</p>
        <ul>
          <li>Your computer and browser, such as &quot;Windows 11, Chrome&quot;.</li>
          <li>What you pressed, and what happened.</li>
          <li>The exact words of any message you saw.</li>
        </ul>
        <p><strong>Please don&apos;t send the recording.</strong> It may show things you&apos;d rather keep private, and we can usually help without it.</p>
      </Section>
      <Section title="If you've lost a recording">
        <p>We can&apos;t get it back for you, because we never had it. Open ScreenFern in the same browser on the same computer and look under Your recordings. If it isn&apos;t listed, it may have been deleted or cleared with your browser&apos;s data.</p>
      </Section>
      <Section title="If we got something wrong">
        <p>Send the page&apos;s address and what&apos;s wrong with it. A link that shows the right answer helps. Here&apos;s <a href="/editorial-policy/">how we handle corrections</a>.</p>
      </Section>
      <Section title="Privacy and legal notices">
        <p>You can use the same email address for privacy requests, advertising concerns or copyright notices. See our <a href="/privacy/">privacy page</a> and <a href="/terms/">terms of use</a>.</p>
      </Section>
      <Section title="No sound?">
        <p>That&apos;s the most common problem with screen recordings, and you can probably fix it now: <a href="/screen-recording-no-sound/">why a recording has no sound</a>.</p>
      </Section>
    </Article>
  );
}
