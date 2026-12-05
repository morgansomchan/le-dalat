import type { Metadata } from "next";
import { HOUSE, SITE_URL, absolute } from "@/lib/house";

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
}: {
  /** Without the house name — it is appended. Omit for the homepage. */
  title?: string;
  description: string;
  path: string;
  image?: string;
  index?: boolean;
}): Metadata {
  const fullTitle = title
    ? `${title} — ${HOUSE.name}, Bangkok`
    : `${HOUSE.name} — ${HOUSE.tagline} · Since ${HOUSE.founded}`;
  const url = absolute(path);

  return {
    title: fullTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: HOUSE.name,
      locale: "en_US",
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
