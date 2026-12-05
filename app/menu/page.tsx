import Link from "next/link";
import TrackView from "@/components/TrackView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";
import {
  MENU,
  MENU_FOOTNOTE,
  formatPrice,
  menuIsPublished,
} from "@/lib/menu";

/**
 * /menu — the menu as readable text.
 *
 * It had been wearing the homepage's title and description, which told Google
 * that the two pages were the same page. It now carries its own, plus the
 * canonical and Open Graph tags every page gets from pageMetadata().
 *
 * The dishes come from lib/menu.ts. While that file is empty the page keeps
 * its holding message rather than showing an empty menu — but the title, the
 * description and the structured data are correct either way, so the page can
 * be indexed and advertised before the last price is settled.
 */
export const metadata = pageMetadata({
  title: "Menu",
  description: `The menu at ${HOUSE.name}: Vietnamese fine dining on Sukhumvit Soi 23, Bangkok. Lunch and dinner daily, ${HOUSE.priceRangeText} per person.`,
  path: "/menu",
});

export default function MenuPage() {
  const published = menuIsPublished();

  return (
    <main className="min-h-svh bg-umber-deep px-6 py-20 sm:py-28">
      <TrackView event="view_menu" />
      <div className="mx-auto max-w-2xl">
        <header className="text-center">
          <p className="eyebrow">The Menu</p>
          <h1 className="mt-6 font-serif text-3xl text-parchment sm:text-4xl">
            {published ? "What the kitchen sends out" : "The kitchen is writing."}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-cream/70">
            {published ? (
              <>
                Vietnamese cooking as the family has served it since{" "}
                {HOUSE.founded}. Lunch {HOUSE.hours.lunch.opens}
                &ndash;{HOUSE.hours.lunch.closes}, dinner{" "}
                {HOUSE.hours.dinner.opens}&ndash;{HOUSE.hours.dinner.closes},
                daily. Around {HOUSE.priceRangeText} a person.
              </>
            ) : (
              <>
                The full menu joins the site shortly. The signature dishes are
                already waiting on the homepage, and the kitchen will tell you
                the rest by telephone.
              </>
            )}
          </p>
        </header>

        {published ? (
          <div className="mt-16 space-y-14">
            {MENU.filter((s) => s.dishes.length > 0).map((section) => (
              <section key={section.title}>
                <h2 className="border-b border-gold/20 pb-3 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold">
                  {section.title}
                </h2>
                {section.blurb ? (
                  <p className="mt-3 font-serif text-sm italic text-cream/55">
                    {section.blurb}
                  </p>
                ) : null}
                <ul className="mt-6 space-y-6">
                  {section.dishes.map((dish) => (
                    <li key={dish.name}>
                      <div className="flex items-baseline gap-3">
                        <h3 className="font-serif text-lg text-parchment">
                          {dish.name}
                          {dish.signature ? (
                            <span
                              className="ml-2 align-middle font-sans text-[0.5625rem] tracking-[0.2em] uppercase text-gold/80"
                              title="A dish the house is known for"
                            >
                              Signature
                            </span>
                          ) : null}
                        </h3>
                        <span
                          aria-hidden
                          className="h-px flex-1 translate-y-[-0.2em] bg-gold/15"
                        />
                        {dish.price !== undefined ? (
                          <span className="font-sans text-sm text-cream/75">
                            {formatPrice(dish.price)}
                          </span>
                        ) : dish.note ? (
                          <span className="font-sans text-xs text-cream/55">
                            {dish.note}
                          </span>
                        ) : null}
                      </div>
                      {dish.description ? (
                        <p className="mt-1 max-w-prose text-sm leading-relaxed text-cream/60">
                          {dish.description}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <p className="border-t border-gold/15 pt-6 text-center font-sans text-xs leading-relaxed text-cream/55">
              {MENU_FOOTNOTE ??
                "Prices in Thai baht. Please tell us about allergies when you book."}
            </p>
          </div>
        ) : null}

        <div className="mt-16 flex flex-wrap items-center justify-center gap-4">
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
          <Link
            href="/"
            className="inline-flex min-h-11 items-center px-2 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-cream/60 transition-colors duration-500 hover:text-parchment"
          >
            Return to the garden
          </Link>
        </div>
      </div>
    </main>
  );
}
