import type { Metadata } from "next";
import { Fraunces, Jost } from "next/font/google";
import "./globals.css";
import AttributionCapture from "@/components/AttributionCapture";
import SiteAnalytics from "@/components/SiteAnalytics";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { HOUSE, SITE_URL, restaurantSchema } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

/**
 * Typography (design_brief.md §4):
 * - Fraunces: high-contrast serif with Belle Epoque character. Headlines,
 *   timeline dates, italic accent lines.
 * - Jost: quiet geometric sans echoing the logo lettering. UI, body,
 *   letterspaced uppercase eyebrows and buttons.
 */
// Fraunces is a variable font, and every axis asked for here is shipped in
// the file the browser must download before the headline settles into its
// real face. opsz, SOFT and WONK were declared but never driven: nothing in
// the CSS sets font-variation-settings, so the house was paying for three
// axes of range it never moved. Weight alone is what the design uses.
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
});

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
      </body>
    </html>
  );
}
