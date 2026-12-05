import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { pathFor } from "@/lib/lang-path";

/**
 * The EN / ไทย toggle for the inner pages, which have no site header. It
 * names the other language in that language, and links to the same page in
 * it. `path` is the page's English path.
 */
export default function PageLangSwitch({ lang, path }: { lang: Lang; path: string }) {
  const other: Lang = lang === "en" ? "th" : "en";
  return (
    <div className="mx-auto flex max-w-2xl justify-end">
      <Link
        href={pathFor(other, path)}
        hrefLang={other}
        lang={other}
        aria-label={other === "th" ? "อ่านหน้านี้เป็นภาษาไทย" : "Read this page in English"}
        className="inline-flex min-h-11 items-center gap-2 border border-gold/30 px-4 font-sans text-[0.75rem] tracking-[0.12em] text-cream/80 transition-colors duration-500 hover:border-gold hover:text-parchment"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 text-gold/80" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </svg>
        {other === "th" ? "ภาษาไทย" : "English"}
      </Link>
    </div>
  );
}
