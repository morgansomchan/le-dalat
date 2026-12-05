import type { CSSProperties } from "react";
import { LangProvider } from "@/lib/i18n";
import { fraunces, jost, thaiSans, thaiSerif } from "@/lib/fonts";

/**
 * Everything under /th is Thai.
 *
 * The <html lang> is set once in the root layout and stays en-US; this
 * wrapper carries lang="th" for the whole page instead, which is what screen
 * readers and the browser's line-breaking honour. (Google reads the language
 * from the text itself and from hreflang, not from the lang attribute.)
 *
 * The font variables are re-pointed here so every font-serif / font-sans on
 * the page falls through to a Thai face for Thai glyphs.
 */
export default function ThaiLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--font-fraunces": `${fraunces.style.fontFamily}, ${thaiSerif.style.fontFamily}`,
    "--font-jost": `${jost.style.fontFamily}, ${thaiSans.style.fontFamily}`,
  } as CSSProperties;
  return (
    <div
      lang="th"
      className={`${thaiSerif.variable} ${thaiSans.variable} lang-th flex min-h-full flex-1 flex-col font-sans`}
      style={style}
    >
      <LangProvider lang="th">{children}</LangProvider>
    </div>
  );
}
