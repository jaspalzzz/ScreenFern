import { SITE, type SiteDetails } from "@/config/site";

function scriptJson(data: Record<string, unknown>) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: scriptJson(data) }} />;
}

export function buildWebsiteSchema(site: SiteDetails = SITE): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "ScreenFern",
    description:
      "Free browser-based screen recorder and local video tools. Record, trim, compress, convert WebM to MP4, and make GIFs with no uploads, no sign-up, and no watermark.",
    ...(site.url ? { url: `${site.url}/` } : {}),
    ...(site.owner ? { publisher: { "@type": "Organization", name: site.owner } } : {}),
  };
}

export function buildToolSchema(
  {
    path,
    name,
    description,
    features,
  }: { path: string; name: string; description: string; features: string[] },
  site: SiteDetails = SITE,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    browserRequirements: "Requires a modern desktop browser with WebCodecs and MediaRecorder support",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: features,
    ...(site.url ? { url: `${site.url}${path}` } : {}),
    ...(site.owner ? { creator: { "@type": "Organization", name: site.owner } } : {}),
  };
}

export function buildArticleSchema(
  {
    path,
    headline,
    description,
    dateModified,
  }: { path: string; headline: string; description: string; dateModified: string },
  site: SiteDetails = SITE,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    dateModified,
    inLanguage: "en",
    ...(site.url ? { mainEntityOfPage: `${site.url}${path}` } : {}),
    ...(site.owner
      ? {
          author: { "@type": "Organization", name: site.owner },
          publisher: { "@type": "Organization", name: site.owner },
        }
      : { publisher: { "@type": "Organization", name: "ScreenFern" } }),
  };
}

export function buildBreadcrumbSchema(
  { path, name }: { path: string; name: string },
  site: SiteDetails = SITE,
): Record<string, unknown> | null {
  if (!site.url || path === "/") return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ScreenFern", item: `${site.url}/` },
      { "@type": "ListItem", position: 2, name, item: `${site.url}${path}` },
    ],
  };
}

export function WebsiteJsonLd() {
  return <JsonLdScript data={buildWebsiteSchema()} />;
}

export function ToolJsonLd(props: { path: string; name: string; description: string; features: string[] }) {
  const breadcrumb = buildBreadcrumbSchema({ path: props.path, name: props.name });
  return (
    <>
      <JsonLdScript data={buildToolSchema(props)} />
      {breadcrumb && <JsonLdScript data={breadcrumb} />}
    </>
  );
}

export function ArticleJsonLd(props: { path: string; headline: string; description: string; dateModified: string }) {
  const breadcrumb = buildBreadcrumbSchema({ path: props.path, name: props.headline });
  return (
    <>
      <JsonLdScript data={buildArticleSchema(props)} />
      {breadcrumb && <JsonLdScript data={breadcrumb} />}
    </>
  );
}
