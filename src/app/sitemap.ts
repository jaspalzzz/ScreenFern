import type { MetadataRoute } from "next";
import { SITE, SITE_PAGES } from "@/config/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE.launched || !SITE.url) return [];

  return SITE_PAGES.map(({ path, lastModified, changeFrequency, priority }) => ({
    url: `${SITE.url}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
