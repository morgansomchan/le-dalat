import type { MetadataRoute } from "next";
import { PAGES, absolute } from "@/lib/house";

/**
 * Serves /sitemap.xml from the one page list in lib/house.ts, so a page cannot
 * be added to the site and left out of the sitemap.
 *
 * Guest manage links (/reservation/<token>) are deliberately absent — they are
 * private, one per booking, and infinite in number.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({
    url: absolute(p.path),
    lastModified: p.lastModified,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
}
