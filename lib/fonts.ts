import { Fraunces, Jost, Noto_Serif_Thai, Noto_Sans_Thai } from "next/font/google";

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
export const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

// Jost is not preloaded. The first thing a guest sees, and the element LCP is
// measured on, is the Fraunces wordmark, so that is the one font worth a
// preload; Jost still loads with font-display: swap (next/font's default) and
// a metric-matched fallback, so nothing shifts while it arrives.
export const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  preload: false,
});

/**
 * Thai. Fraunces and Jost carry no Thai glyphs, so the Thai pages put a Thai
 * face behind each one: Latin text keeps the house's letters, and Thai falls
 * through to Noto, which was drawn to sit beside Latin serifs and sans.
 * Declared here, used only by app/th/layout.tsx, so English pages never
 * download them.
 */
export const thaiSerif = Noto_Serif_Thai({
  subsets: ["thai"],
  weight: ["400", "500"],
  preload: false,
  variable: "--font-thai-serif",
});

export const thaiSans = Noto_Sans_Thai({
  subsets: ["thai"],
  weight: ["300", "400", "500"],
  preload: false,
  variable: "--font-thai-sans",
});
