import type { Metadata } from "next";
import "./globals.css";
import { fraunces, jost } from "@/lib/fonts";
import AttributionCapture from "@/components/AttributionCapture";
import SiteAnalytics from "@/components/SiteAnalytics";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import ConsentNotice from "@/components/ConsentNotice";
import { HOUSE, SITE_URL, restaurantSchema } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";
import { GOOGLE_TAG_ON, googleTagInitScript } from "@/lib/track";

/**
 * metadataBase is what lets every page's relative canonical and og:image
 * resolve to absolute https://www.ledalat.com URLs. Without it Next emits
 * relative Open Graph paths, which no social scraper will follow.
 *
 * The homepage's own metadata is defined here, as the root default; the other
 * pages override it through pageMetadata().
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMetadata({
    description: HOUSE.description,
    path: "/",
  }),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-US"
      className={`${fraunces.variable} ${jost.variable} h-full antialiased`}
    >
      <head>
        {/*
          Google tag bootstrap: the gtag queue, Consent Mode defaults (denied
          until the guest chooses) and the GA4 / Ads config. Inline and tiny,
          so it costs no request; gtag.js itself loads after the page is
          interactive (components/GoogleAnalytics.tsx). Absent when no id is set.
        */}
        {GOOGLE_TAG_ON && (
          <script
            id="google-tag-init"
            // Built from our own build-time constants — no guest data reaches it.
            dangerouslySetInnerHTML={{ __html: googleTagInitScript() }}
          />
        )}
        {/*
          Restaurant JSON-LD, on every page because it describes the house
          rather than the page. Built from lib/house.ts, so the hours and the
          phone number here can never drift from the ones on screen.
        */}
        <script
          type="application/ld+json"
          // The object is ours, built from constants — no guest data reaches it.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema()) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <AttributionCapture />
        {children}
        <SiteAnalytics />
        <GoogleAnalytics />
        <ConsentNotice />
      </body>
    </html>
  );
}
