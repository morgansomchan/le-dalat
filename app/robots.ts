import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/house";

/**
 * Serves /robots.txt.
 *
 * Open to everything, answer engines included: a restaurant wants to be
 * quoted. GPTBot, PerplexityBot and Google-Extended are named explicitly
 * rather than left to the wildcard, because each is the crawler people
 * actually ask about and silence invites someone to "fix" it later.
 * OAI-SearchBot (ChatGPT search), ClaudeBot and Bingbot (which also feeds
 * Copilot and DuckDuckGo) are named for the same reason, so the menu and the
 * contact page are readable by every answer engine a guest might ask.
 *
 * No Host: line. It was Yandex-only, and Google ignores it.
 *
 * The one closed door: /reservation/<token> is a guest's own booking, reached
 * by a private link. It is kept out of every index, and the page itself also
 * carries noindex, so neither a crawler nor a careless share exposes it.
 */
export default function robots(): MetadataRoute.Robots {
  const allowAll = { allow: "/", disallow: ["/reservation/"] };
  return {
    rules: [
      { userAgent: "*", ...allowAll },
      { userAgent: "GPTBot", ...allowAll },
      { userAgent: "PerplexityBot", ...allowAll },
      { userAgent: "Google-Extended", ...allowAll },
      { userAgent: "OAI-SearchBot", ...allowAll },
      { userAgent: "ClaudeBot", ...allowAll },
      { userAgent: "Bingbot", ...allowAll },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
