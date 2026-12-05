import Link from "next/link";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

/**
 * /contact — address, hours and the house line, as text a crawler can read.
 *
 * This URL was returning 404. Everything on it comes from lib/house.ts, which
 * is the same source as the JSON-LD and llms.txt: the hours a guest reads here
 * cannot disagree with the hours Google was told.
 */
export const metadata = pageMetadata({
  title: "Visit Us",
  description: `${HOUSE.name} is at ${HOUSE.address.street}, ${HOUSE.address.locality}, Bangkok. Lunch ${HOUSE.hours.lunch.opens}–${HOUSE.hours.lunch.closes}, dinner ${HOUSE.hours.dinner.opens}–${HOUSE.hours.dinner.closes}, daily. Telephone ${HOUSE.phone}.`,
  path: "/contact",
});

const rows = [
  {
    label: "Address",
    body: (
      <>
        <a
          href={HOUSE.maps}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-parchment"
        >
          {HOUSE.address.street}
        </a>
        <span className="block text-cream/45">
          {HOUSE.address.locality}, {HOUSE.address.region}{" "}
          {HOUSE.address.postalCode}
        </span>
        <span className="mt-1 block text-cream/45">
          A wooden villa behind green gates. Look for the garden.
        </span>
      </>
    ),
  },
  {
    label: "Telephone",
    body: (
      <>
        <a
          href={`tel:${HOUSE.phoneHref}`}
          className="transition-colors hover:text-parchment"
        >
          {HOUSE.phone}
        </a>
        <span className="block text-cream/45">
          02 259 9593 within Thailand
        </span>
      </>
    ),
  },
  {
    label: "Hours",
    body: (
      <>
        Lunch {HOUSE.hours.lunch.opens}&ndash;{HOUSE.hours.lunch.closes}
        <span className="block">
          Dinner {HOUSE.hours.dinner.opens}&ndash;{HOUSE.hours.dinner.closes}
        </span>
        <span className="block text-cream/45">
          Every day. Last booking 13:30 &middot; 21:30.
        </span>
      </>
    ),
  },
  {
    label: "Elsewhere",
    body: (
      <>
        <a
          href={HOUSE.social.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-parchment"
        >
          Facebook
        </a>
        {" · "}
        <a
          href={HOUSE.social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-parchment"
        >
          Instagram
        </a>
        {" · "}
        <a
          href={HOUSE.social.line}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-parchment"
        >
          LINE
        </a>
      </>
    ),
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-svh bg-umber-deep px-6 py-20 sm:py-28">
      <div className="mx-auto max-w-2xl">
        <header className="text-center">
          <p className="eyebrow">Visit Us</p>
          <h1 className="mt-6 font-serif text-3xl text-parchment sm:text-4xl">
            One house, on Soi 23.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-cream/70">
            {HOUSE.name} has one address and one telephone number. Anything
            else you may have been given is not the house.
          </p>
        </header>

        <dl className="mt-14 divide-y divide-gold/12 border-y border-gold/15">
          {rows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-1 gap-1 py-6 sm:grid-cols-[9rem_1fr] sm:gap-6"
            >
              <dt className="font-sans text-[0.625rem] tracking-[0.25em] uppercase text-gold/80">
                {row.label}
              </dt>
              <dd className="font-sans text-sm leading-relaxed text-cream/75">
                {row.body}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/reservation"
            className="inline-flex min-h-11 items-center border border-gold/60 bg-gold/10 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            Reserve a table
          </Link>
          <a
            href={`tel:${HOUSE.phoneHref}`}
            className="inline-flex min-h-11 items-center border border-gold/40 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            Call the house
          </a>
          <a
            href={HOUSE.maps}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center px-2 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-cream/60 transition-colors duration-500 hover:text-parchment"
          >
            Directions
          </a>
        </div>
      </div>
    </main>
  );
}
