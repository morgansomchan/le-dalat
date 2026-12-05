import Link from "next/link";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

/**
 * /about — the house's story in plain text.
 *
 * This URL was returning 404 while things outside the site pointed at it, so
 * it now answers. Nothing here is new: every claim below already appears on
 * the homepage, which is deliberate. CLAUDE.md holds all story content as
 * PLACEHOLDER until the family approves it, so this page repeats only what
 * the house already says in public — 1983, Madame Hoa Ly, Soi 23, the villa,
 * the garden, three generations — and invents no further history.
 */
export const metadata = pageMetadata({
  title: "Our Story",
  description: `${HOUSE.name} has served Vietnamese cooking in a wooden villa on Sukhumvit Soi 23 since ${HOUSE.founded}. Family run, three generations, one address in Bangkok.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <main className="min-h-svh bg-umber-deep px-6 py-20 sm:py-28">
      <div className="mx-auto max-w-2xl">
        <header className="text-center">
          <p className="eyebrow">Our Story</p>
          <h1 className="mt-6 font-serif text-3xl text-parchment sm:text-4xl">
            A table set in {HOUSE.founded}, never cleared.
          </h1>
        </header>

        <div className="mt-14 space-y-6 text-[0.9375rem] leading-relaxed text-cream/75">
          <p>
            Madame Hoa Ly welcomed her first guests in {HOUSE.founded}, opening{" "}
            {HOUSE.name}{" "}
            on Sukhumvit Soi 23 as Bangkok&rsquo;s pioneer upscale
            Vietnamese restaurant. The house has stayed where she put it.
          </p>
          <p>
            It is a wooden villa behind green gates, with a garden that the
            traffic on Sukhumvit never quite reaches. Guests who have been
            coming for decades still ask for the same tables. Three generations
            of the family will say good evening.
          </p>
          <p>
            The kitchen cooks Vietnamese food as the family has always served
            it &mdash; lunch and dinner, every day, at around{" "}
            {HOUSE.priceRangeText} a person.
          </p>
          <p className="font-serif text-base italic text-gold/85">
            One house, one address. There is no second branch.
          </p>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-center gap-4 border-t border-gold/15 pt-10">
          <Link
            href="/reservation"
            className="inline-flex min-h-11 items-center border border-gold/60 bg-gold/10 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            Reserve a table
          </Link>
          <Link
            href="/menu"
            className="inline-flex min-h-11 items-center border border-gold/40 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            The menu
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center px-2 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-cream/60 transition-colors duration-500 hover:text-parchment"
          >
            Visit us
          </Link>
        </div>
      </div>
    </main>
  );
}
