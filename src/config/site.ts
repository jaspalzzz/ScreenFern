import type { Metadata } from "next";

export interface SiteDetails {
  /** Turned on in release week: search engines may then list the site. */
  launched: boolean;
  /** Live origin without a trailing slash, e.g. "https://example.com". Set once the domain is bought. */
  url: string | null;
  /** Who runs the site, for the About page. */
  owner: string | null;
  /** Contact email on the site's own domain. */
  email: string | null;
  /** AdSense publisher ID ("ca-pub-...") once issued for review/ads; null keeps all ad code off. */
  adsenseClient: string | null;
}

export interface SitePageEntry {
  path: string;
  lastModified: string;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
}

/** Fixed set of public routes (6 tools, 3 guides, 7 info/trust pages). */
export const SITE_PAGES: readonly SitePageEntry[] = [
  { path: "/", lastModified: "2026-12-15", changeFrequency: "monthly", priority: 1.0 },
  { path: "/webcam-recorder/", lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.9 },
  { path: "/video-trimmer/", lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.9 },
  { path: "/video-compressor/", lastModified: "2026-12-11", changeFrequency: "monthly", priority: 0.9 },
  { path: "/webm-to-mp4/", lastModified: "2026-12-11", changeFrequency: "monthly", priority: 0.9 },
  { path: "/video-to-gif/", lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.9 },
  { path: "/record-zoom-teams-meeting/", lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.8 },
  { path: "/record-tutorial-with-face/", lastModified: "2026-12-11", changeFrequency: "monthly", priority: 0.8 },
  { path: "/screen-recording-no-sound/", lastModified: "2026-12-11", changeFrequency: "monthly", priority: 0.8 },
  { path: "/how-it-works/", lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about/", lastModified: "2026-12-15", changeFrequency: "yearly", priority: 0.5 },
  { path: "/contact/", lastModified: "2026-12-15", changeFrequency: "yearly", priority: 0.5 },
  { path: "/privacy/", lastModified: "2026-12-15", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms/", lastModified: "2026-12-11", changeFrequency: "yearly", priority: 0.4 },
  { path: "/disclaimer/", lastModified: "2026-12-11", changeFrequency: "yearly", priority: 0.4 },
  { path: "/editorial-policy/", lastModified: "2026-12-11", changeFrequency: "yearly", priority: 0.4 },
] as const;

/** Stops the site from going public with a trust page, domain, or ad config unfinished. */
export function checkSite(site: SiteDetails): SiteDetails {
  if (site.url !== null) {
    if (!site.url.startsWith("https://") || site.url.endsWith("/")) {
      throw new Error("src/config/site.ts: url must start with https:// and have no trailing slash");
    }
    try {
      const parsed = new URL(site.url);
      if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
        throw new Error("origin only");
      }
    } catch {
      throw new Error("src/config/site.ts: url must be a valid https origin");
    }
  }

  if (site.email !== null && (!site.email.includes("@") || /\s/.test(site.email))) {
    throw new Error("src/config/site.ts: email must be a valid email address");
  }

  if (site.adsenseClient !== null) {
    if (!site.launched) {
      throw new Error("src/config/site.ts: cannot enable adsenseClient before launched is true");
    }
    if (!/^ca-pub-\d{10,}$/.test(site.adsenseClient)) {
      throw new Error("src/config/site.ts: adsenseClient must look like ca-pub-0000000000000000");
    }
  }

  if (site.launched && !(site.url && site.owner && site.email)) {
    throw new Error("src/config/site.ts: the site cannot launch without a url, owner, and contact email");
  }
  return site;
}

export const SITE = checkSite({
  launched: false,
  url: null,
  owner: null,
  email: null,
  adsenseClient: null,
});

interface PageMetadataOptions {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
}

/** Builds consistent SEO, canonical, and social metadata for a fixed route. */
export function pageMetadata(
  { path, title, description, type = "website" }: PageMetadataOptions,
  site: SiteDetails = SITE,
): Metadata {
  const ogImage = {
    url: "/demo/poster.jpg",
    width: 1280,
    height: 720,
    alt: "ScreenFern — free browser screen recorder and local video tools",
  };
  return {
    title,
    description,
    category: "Technology",
    ...(site.owner ? { authors: [{ name: site.owner }] } : {}),
    ...(site.url ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title,
      description,
      type,
      siteName: "ScreenFern",
      locale: "en_US",
      ...(site.url ? { url: path, images: [ogImage] } : {}),
    },
    twitter: {
      card: site.url ? "summary_large_image" : "summary",
      title,
      description,
      ...(site.url ? { images: [ogImage.url] } : {}),
    },
  };
}
