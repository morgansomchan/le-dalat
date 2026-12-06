/**
 * The house's facts, in one place.
 *
 * Every page's metadata, the Restaurant JSON-LD, the sitemap, robots.txt and
 * llms.txt are all derived from this file. The Presence Audit (4 Dec 2026)
 * asked for one thing above all: that the name, the one address, the hours and
 * the phone number read identically everywhere a machine might look. The only
 * way to keep that true is to stop writing them out by hand.
 *
 * Sources, so a later reader can check rather than trust:
 * - Address, phone and hours: the footer of the homepage, confirmed Aug 2026.
 * - Age: "40+ years", never a founding year (Morgan, Dec 2026). No date
 *   appears in copy or schema; foundingDate is deliberately left out.
 * - geo: the "Le Dalat" POI in OpenStreetMap on Soi Sukhumvit 23.
 *
 * ONE location. The EmQuartier branch is closed and must never reappear here.
 * The number is +66 99 232 8679 (099 232 8679 in Thailand), Morgan, 6 Dec 2026.
 * It replaced the old landline +66 2 259 9593. Never +66 2 664 0670, which is
 * not the house.
 */

export const SITE_URL = "https://www.ledalat.com";

export const HOUSE = {
  name: "Le Dalat",
  legalName: "Le Dalat",
  /** How long the house has run. Never write the founding year. */
  years: "40+ years",
  tagline: "Vietnamese Fine Dining, Bangkok",
  description:
    "A hidden garden on Sukhumvit Soi 23. Vietnamese fine dining in a wooden villa, family run for more than 40 years.",

  phone: "+66 99 232 8679",
  /** As dialled inside Thailand. */
  phoneLocal: "099 232 8679",
  /** E.164, for tel: links and schema.org. */
  phoneHref: "+66992328679",

  address: {
    street: "57 Soi Sukhumvit 23",
    locality: "Khlong Toei Nuea, Watthana",
    region: "Bangkok",
    postalCode: "10110",
    country: "TH",
  },

  geo: { lat: 13.7429139, lon: 100.5634031 },

  /** As on the site and on Google. Bookable windows close an hour earlier. */
  hours: {
    lunch: { opens: "11:30", closes: "14:30" },
    dinner: { opens: "17:30", closes: "22:00" },
  },

  priceRange: "฿฿฿",
  /** Stated in full because "฿฿฿" alone tells a guest nothing. */
  priceRangeText: "600–1,600 THB",
  cuisine: "Vietnamese",

  maps:
    "https://www.google.com/maps/search/?api=1&query=Le+Dalat+57+Soi+Sukhumvit+23+Bangkok",

  social: {
    facebook: "https://www.facebook.com/ledalatrestaurant",
    instagram: "https://www.instagram.com/ledalatrestaurant/",
    line: "https://page.line.me/ysn7495x",
  },

  /** A food photograph, 1200×630, for link previews. */
  ogImage: "/og/le-dalat.jpg",
  logo: "/web_assets/LD-logo-email.png",
} as const;

/** Every day of the week — the house keeps one schedule. */
const ALL_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

/**
 * The pages a crawler should know about, in the order they matter. One list
 * feeds the sitemap and llms.txt, so a new page cannot be added to the site
 * and forgotten by both.
 *
 * `lastModified` is the date the page's CONTENT last changed (UTC, YYYY-MM-DD),
 * not the build time. Stamping every URL with the build time on every deploy
 * teaches Google to ignore the field. Bump a page's date when its words,
 * dishes or prices change, and give every new page its own.
 *
 * `thai` marks a page that also exists under /th (app/th/...). The booking
 * flow is English only for now.
 */
export const PAGES = [
  { path: "/", changeFrequency: "monthly", priority: 1.0, lastModified: "2026-12-05", thai: true },
  { path: "/menu", changeFrequency: "monthly", priority: 0.9, lastModified: "2026-12-05", thai: true },
  { path: "/reservation", changeFrequency: "monthly", priority: 0.9, lastModified: "2026-12-05", thai: false },
  { path: "/pho", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-12-05", thai: true },
  { path: "/faq", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-12-05", thai: true },
  { path: "/about", changeFrequency: "yearly", priority: 0.6, lastModified: "2026-12-05", thai: true },
  { path: "/contact", changeFrequency: "yearly", priority: 0.6, lastModified: "2026-12-05", thai: true },
] as const;

export function absolute(path: string): string {
  return new URL(path, SITE_URL).toString();
}

/**
 * Restaurant JSON-LD. No aggregateRating: the house does not hold review data
 * of its own, and inventing one is the fastest way to lose a rich result.
 * No second branch, and no sameAs entry we cannot point at a real profile.
 */
export function restaurantSchema() {
  const { address, geo, hours } = HOUSE;
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${SITE_URL}/#restaurant`,
    name: HOUSE.name,
    description: HOUSE.description,
    url: SITE_URL,
    telephone: HOUSE.phone,
    servesCuisine: HOUSE.cuisine,
    priceRange: HOUSE.priceRange,
    acceptsReservations: absolute("/reservation"),
    menu: absolute("/menu"),
    image: absolute(HOUSE.ogImage),
    logo: absolute(HOUSE.logo),
    address: {
      "@type": "PostalAddress",
      streetAddress: address.street,
      addressLocality: address.locality,
      addressRegion: address.region,
      postalCode: address.postalCode,
      addressCountry: address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: geo.lat,
      longitude: geo.lon,
    },
    hasMap: HOUSE.maps,
    openingHoursSpecification: [hours.lunch, hours.dinner].map((w) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [...ALL_DAYS],
      opens: w.opens,
      closes: w.closes,
    })),
    sameAs: [
      HOUSE.social.facebook,
      HOUSE.social.instagram,
      HOUSE.social.line,
      HOUSE.maps,
    ],
  };
}
