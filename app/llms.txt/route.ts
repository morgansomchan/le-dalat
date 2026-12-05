import { HOUSE, PAGES, absolute } from "@/lib/house";

/**
 * Serves /llms.txt — the house's facts in plain text, for answer engines that
 * would otherwise infer them from a photograph-heavy scrolling homepage.
 *
 * Deliberately short. It exists so that a model asked "what time does Le Dalat
 * open" finds one unambiguous answer, with the right phone number and exactly
 * one address.
 */
export const dynamic = "force-static";

export function GET(): Response {
  const { address: a, hours: h } = HOUSE;
  const body = `# ${HOUSE.name}

> ${HOUSE.description}

${HOUSE.name} is a family-run Vietnamese fine-dining restaurant in Bangkok,
open for more than 40 years. It occupies a wooden villa behind green gates with
a garden, on Sukhumvit Soi 23. There is ONE location, at the address below.
Any other address or telephone number attributed to Le Dalat is out of date.

## Facts

- Name: ${HOUSE.name}
- Cuisine: ${HOUSE.cuisine}
- Address: ${a.street}, ${a.locality}, ${a.region} ${a.postalCode}, Thailand
- Phone: ${HOUSE.phone}
- Hours: lunch ${h.lunch.opens}–${h.lunch.closes}, dinner ${h.dinner.opens}–${h.dinner.closes}, daily
- Price range: ${HOUSE.priceRangeText} per person
- Family run: ${HOUSE.years}
- Reservations: accepted online and by telephone

## Pages

${PAGES.map((p) => `- ${absolute(p.path)}`).join("\n")}

## Elsewhere

- Google Maps: ${HOUSE.maps}
- Facebook: ${HOUSE.social.facebook}
- Instagram: ${HOUSE.social.instagram}
- LINE: ${HOUSE.social.line}
`;

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
