import localFont from "next/font/local";

/**
 * Every face is served from app/fonts/, not fetched from Google at build time.
 * next/font/google downloads the files during `next build`, and on Vercel that
 * download intermittently failed ("next/font/google queries have exactly one
 * entry"), taking a production deploy down with it. The files here are the
 * same Google Fonts woff2 subsets (latin for the house faces, thai for Noto),
 * so the page looks exactly as before; the build simply no longer leaves home.
 */
// next/font options must be literals, so the unicode ranges are written out
// in each call: latin for the house faces, thai for Noto.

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
export const fraunces = localFont({
  src: [
    { path: "../app/fonts/Fraunces-latin.woff2", weight: "100 900", style: "normal" },
    { path: "../app/fonts/Fraunces-Italic-latin.woff2", weight: "100 900", style: "italic" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
  adjustFontFallback: "Times New Roman",
  variable: "--font-fraunces",
});

// Jost is not preloaded. The first thing a guest sees, and the element LCP is
// measured on, is the Fraunces wordmark, so that is the one font worth a
// preload; Jost still loads with font-display: swap (next/font's default) and
// a metric-matched fallback, so nothing shifts while it arrives.
export const jost = localFont({
  src: "../app/fonts/Jost-latin.woff2",
  weight: "100 900",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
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
export const thaiSerif = localFont({
  src: "../app/fonts/NotoSerifThai-thai.woff2",
  weight: "100 900",
  declarations: [{ prop: "unicode-range", value: "U+02D7, U+0303, U+0331, U+0E01-0E5B, U+200C-200D, U+25CC" }],
  adjustFontFallback: false,
  preload: false,
  variable: "--font-thai-serif",
});

export const thaiSans = localFont({
  src: "../app/fonts/NotoSansThai-thai.woff2",
  weight: "100 900",
  declarations: [{ prop: "unicode-range", value: "U+02D7, U+0303, U+0331, U+0E01-0E5B, U+200C-200D, U+25CC" }],
  adjustFontFallback: false,
  preload: false,
  variable: "--font-thai-sans",
});
