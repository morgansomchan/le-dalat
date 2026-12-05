import type { Metadata } from "next";
import { HOUSE, SITE_URL, absolute } from "@/lib/house";
import type { Lang } from "@/lib/i18n";
import { pathFor } from "@/lib/lang-path";

/**
 * Per-page metadata, built the same way every time.
 *
 * The audit found /menu wearing the homepage's title and description, and no
 * page carrying a canonical or an Open Graph tag. Both are the kind of fault
 * that comes back the moment a page is added by hand, so pages ask for their
 * metadata here instead of composing it themselves.
 *
 * `metadataBase` lives in the root layout, which is what lets the relative
 * paths below resolve to absolute URLs in the rendered tags.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = HOUSE.ogImage,
  index = true,
  lang = "en",
  bilingual = true,
}: {
  /** Without the house name — it is appended. Omit for the homepage. */
  title?: string;
  description: string;
  path: string;
  image?: string;
  index?: boolean;
  /** The page's language. `path` is always the ENGLISH path. */
  lang?: Lang;
  /**
   * True when the page exists in both languages, so each version names the
   * other with hreflang. Pages that are English only (the booking flow, for
   * now) pass false and get no alternates.
   */
  bilingual?: boolean;
}): Metadata {
  const fullTitle = title
    ? `${title} — ${HOUSE.name}, Bangkok`
    : lang === "th"
      ? `${HOUSE.name} — ร้านอาหารเวียดนามระดับไฮเอนด์ กรุงเทพฯ · ตั้งแต่ปี ${HOUSE.founded}`
      : `${HOUSE.name} — ${HOUSE.tagline} · Since ${HOUSE.founded}`;
  const url = absolute(pathFor(lang, path));
  const languages = bilingual
    ? {
        en: absolute(path),
        th: absolute(pathFor("th", path)),
        "x-default": absolute(path),
      }
    : undefined;

  return {
    title: fullTitle,
    description,
    alternates: { canonical: url, ...(languages ? { languages } : {}) },
    openGraph: {
      type: "website",
      siteName: HOUSE.name,
      locale: lang === "th" ? "th_TH" : "en_US",
      ...(bilingual ? { alternateLocale: lang === "th" ? ["en_US"] : ["th_TH"] } : {}),
      title: fullTitle,
      description,
      url,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: `${HOUSE.name}, Bangkok`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
    ...(index
      ? {}
      : { robots: { index: false, follow: false, nocache: true } }),
  };
}

export const SITE = SITE_URL;
