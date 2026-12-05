import type { MetadataRoute } from "next";
import { PAGES, absolute } from "@/lib/house";
import { pathFor } from "@/lib/lang-path";

/**
 * Serves /sitemap.xml from the one page list in lib/house.ts, so a page cannot
 * be added to the site and left out of the sitemap.
 *
 * Guest manage links (/reservation/<token>) are deliberately absent — they are
 * private, one per booking, and infinite in number.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((p): MetadataRoute.Sitemap => {
    const en = absolute(p.path);
    if (!p.thai) {
      return [{ url: en, lastModified: p.lastModified, changeFrequency: p.changeFrequency, priority: p.priority }];
    }
    // Both versions, each naming the other (hreflang in the sitemap).
    const th = absolute(pathFor("th", p.path));
    const alternates = { languages: { en, th } };
    return [
      { url: en, lastModified: p.lastModified, changeFrequency: p.changeFrequency, priority: p.priority, alternates },
      { url: th, lastModified: p.lastModified, changeFrequency: p.changeFrequency, priority: p.priority, alternates },
    ];
  });
}
