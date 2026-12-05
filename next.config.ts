import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Images.
   *
   * The homepage's LCP was 7.6s against a 2.5s target. The photographs are
   * 14-16MB originals around 3840px wide, and the default deviceSizes list
   * tops out at exactly 3840 — so a desktop guest was served a transform of
   * the full-resolution file. Nothing here is ever displayed wider than its
   * container, and past ~1600px the difference is invisible on a photograph
   * sitting behind a gradient scrim.
   *
   * Capping deviceSizes caps the srcset: the largest candidate a browser can
   * choose is now 1600px. AVIF first, WebP second. The source files were
   * downscaled to 1600px as well, which is what keeps the optimizer quick on
   * a cold cache.
   */
  images: {
    deviceSizes: [360, 480, 640, 828, 1080, 1280, 1600],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },

  /**
   * One house, one address. ledalatbkk.com is a memorable alias for print,
   * Google Business and LINE — it must never serve a second copy of the site,
   * or search engines split the house's standing between two identical
   * domains. Both spellings land permanently on the canonical www.ledalat.com,
   * carrying the path with them: a card printed with ledalatbkk.com/menu still
   * opens the menu.
   */
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(www\\.)?ledalatbkk\\.com" }],
        destination: "https://www.ledalat.com/:path*",
        permanent: true, // 308 — tells search engines to consolidate, not to keep both
      },
      /**
       * Short share links, counted by the page they open. Every link under
       * /reserve/ opens the booking flow and labels the booking
       * "<source>-reserve" (www.ledalat.com/reserve/google is Google's
       * reservation link, /reserve/ig is Instagram's). A plain visit to the
       * homepage carries no tag; the referrer decides, as for any page.
       * lib/attribution.ts saves the tag, then tidies it out of the address
       * bar. Temporary (307), so a link can be repointed later.
       *
       * Older links stay working: /google, /line, /fb and /reservation/google
       * open booking with the same labels, and /ig opens the homepage.
       */
      ...(
        [
          ["reserve/ig", "/reservation?src=instagram-reserve"],
          ["reserve/google", "/reservation?src=google-reserve"],
          ["reserve/line", "/reservation?src=line-reserve"],
          ["reserve/fb", "/reservation?src=facebook-reserve"],
          ["reservation/google", "/reservation?src=google-reserve"],
          ["google", "/reservation?src=google-reserve"],
          ["line", "/reservation?src=line-reserve"],
          ["fb", "/reservation?src=facebook-reserve"],
          ["ig", "/?src=instagram-home"],
        ] as const
      ).map(([path, destination]) => ({
        source: `/${path}`,
        destination,
        permanent: false,
      })),
    ];
  },
};

export default nextConfig;
