import { describe, expect, it } from "vitest";
import { SITE_PAGES, checkSite, pageMetadata } from "../src/config/site";
import { buildArticleSchema, buildBreadcrumbSchema, buildToolSchema, buildWebsiteSchema } from "../src/features/site/JsonLd";

describe("launching", () => {
  const ready = {
    launched: true,
    url: "https://example.com",
    owner: "A",
    email: "a@example.com",
    adsenseClient: null,
  };

  it("is refused until there is a url, owner, and email", () => {
    expect(() => checkSite({ ...ready, url: null })).toThrow();
    expect(() => checkSite({ ...ready, owner: null })).toThrow();
    expect(() => checkSite({ ...ready, email: null })).toThrow();
    expect(checkSite(ready).launched).toBe(true);
    expect(checkSite({ launched: false, url: null, owner: null, email: null, adsenseClient: null }).launched).toBe(false);
  });

  it("rejects malformed urls, emails, or premature adsense ids", () => {
    expect(() => checkSite({ ...ready, url: "http://example.com" })).toThrow();
    expect(() => checkSite({ ...ready, url: "https://example.com/" })).toThrow();
    expect(() => checkSite({ ...ready, email: "not-an-email" })).toThrow();
    expect(() => checkSite({ launched: false, url: null, owner: null, email: null, adsenseClient: "ca-pub-1234567890123456" })).toThrow();
    expect(() => checkSite({ ...ready, adsenseClient: "bad" })).toThrow();
    expect(checkSite({ ...ready, adsenseClient: "ca-pub-1234567890123456" }).adsenseClient).toBe("ca-pub-1234567890123456");
  });
});

describe("site pages and metadata", () => {
  it("lists the 16 fixed routes with unique trailing-slash paths", () => {
    expect(SITE_PAGES).toHaveLength(16);
    const paths = SITE_PAGES.map((page) => page.path);
    expect(new Set(paths).size).toBe(16);
    for (const path of paths) {
      expect(path.startsWith("/")).toBe(true);
      expect(path.endsWith("/")).toBe(true);
    }
  });

  it("adds canonical and openGraph urls only once a live url is set", () => {
    const preLaunch = pageMetadata(
      { path: "/video-trimmer/", title: "Title", description: "Desc" },
      { launched: false, url: null, owner: null, email: null, adsenseClient: null },
    );
    expect(preLaunch.alternates).toBeUndefined();
    expect(preLaunch.openGraph?.url).toBeUndefined();

    const live = pageMetadata(
      { path: "/video-trimmer/", title: "Title", description: "Desc" },
      { launched: true, url: "https://example.com", owner: "A", email: "a@example.com", adsenseClient: null },
    );
    expect(live.alternates?.canonical).toBe("/video-trimmer/");
    expect(live.openGraph?.url).toBe("/video-trimmer/");
    expect(live.openGraph?.images).toBeDefined();
    expect(live.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("builds valid factual Schema.org JSON-LD without fake URLs pre-launch", () => {
    const pre = { launched: false, url: null, owner: null, email: null, adsenseClient: null };
    const live = { launched: true, url: "https://example.com", owner: "ScreenFern Team", email: "hi@example.com", adsenseClient: null };

    expect(buildWebsiteSchema(pre).url).toBeUndefined();
    expect(buildWebsiteSchema(live).url).toBe("https://example.com/");
    expect(buildToolSchema({ path: "/video-trimmer/", name: "Trimmer", description: "Trim", features: ["Fast"] }, live)["@type"]).toBe("WebApplication");
    expect(buildArticleSchema({ path: "/how-it-works/", headline: "How", description: "Desc", dateModified: "2026-12-15" }, live)["@type"]).toBe("Article");
    expect(buildBreadcrumbSchema({ path: "/video-trimmer/", name: "Trimmer" }, pre)).toBeNull();
    expect(buildBreadcrumbSchema({ path: "/video-trimmer/", name: "Trimmer" }, live)?.["@type"]).toBe("BreadcrumbList");
  });
});
