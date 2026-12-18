import localFont from "next/font/local";

/**
 * The reservation flow's question voice — Cormorant Garamond, per the
 * Gate 5A revision spec. Scoped to /reserve and /reservation/[token]
 * via the --font-reserve-serif variable; the homepage keeps its own
 * serif untouched.
 */
// Served from app/fonts/ (same Google Fonts latin subset) so the build never
// fetches from Google; see lib/fonts.ts.
export const reserveSerif = localFont({
  src: [
    { path: "../../app/fonts/CormorantGaramond-latin.woff2", weight: "300 700", style: "normal" },
    { path: "../../app/fonts/CormorantGaramond-Italic-latin.woff2", weight: "300 700", style: "italic" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
  adjustFontFallback: "Times New Roman",
  variable: "--font-reserve-serif",
});
