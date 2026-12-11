export interface SiteDetails {
  /** Turned on in release week: search engines may then list the site. */
  launched: boolean;
  /** Who runs the site, for the About page. */
  owner: string | null;
  /** On the site's own domain. */
  email: string | null;
}

/** Stops the site from going public with a trust page unfinished. */
export function checkSite(site: SiteDetails): SiteDetails {
  if (site.launched && !(site.owner && site.email)) {
    throw new Error("src/config/site.ts: the site cannot launch without an owner and a contact email");
  }
  return site;
}

export const SITE = checkSite({ launched: false, owner: null, email: null });
