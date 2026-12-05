import Link from "next/link";
import TrackView from "@/components/TrackView";
import PageLangSwitch from "@/components/PageLangSwitch";
import { HOUSE, SITE_URL, absolute } from "@/lib/house";
import type { Lang } from "@/lib/i18n";
import { pathFor } from "@/lib/lang-path";
import {
  MENU,
  MENU_FOOTNOTE,
  formatPrice,
  menuIsPublished,
} from "@/lib/menu";
import { DISH_TH, MENU_FOOTNOTE_TH, SECTION_TH } from "@/lib/menu-th";

/**
 * The menu page, in either language (/menu and /th/menu).
 *
 * The dishes come from lib/menu.ts; the Thai descriptions and section titles
 * from lib/menu-th.ts. Dish names and prices are the same in both.
 */
const COPY = {
  en: {
    eyebrow: "The Menu",
    title: "What the kitchen sends out",
    holdingTitle: "The kitchen is writing.",
    intro: `Vietnamese cooking as the family has served it since ${HOUSE.founded}. Lunch ${HOUSE.hours.lunch.opens}–${HOUSE.hours.lunch.closes}, dinner ${HOUSE.hours.dinner.opens}–${HOUSE.hours.dinner.closes}, daily. Around ${HOUSE.priceRangeText} a person.`,
    holding:
      "The full menu joins the site shortly. The signature dishes are already waiting on the homepage, and the kitchen will tell you the rest by telephone.",
    signature: "Signature",
    signatureTitle: "A dish the house is known for",
    footnote: "Prices in Thai baht. Please tell us about allergies when you book.",
    reserve: "Reserve a table",
    call: "Call the house",
    home: "Return to the garden",
  },
  th: {
    eyebrow: "เมนู",
    title: "อาหารจากครัวของเรา",
    holdingTitle: "ครัวกำลังเขียนเมนู",
    intro: `อาหารเวียดนามแบบที่ครอบครัวของเราเสิร์ฟมาตั้งแต่ปี ${HOUSE.founded} มื้อกลางวัน ${HOUSE.hours.lunch.opens}–${HOUSE.hours.lunch.closes} น. มื้อค่ำ ${HOUSE.hours.dinner.opens}–${HOUSE.hours.dinner.closes} น. ทุกวัน ประมาณ 600–1,600 บาทต่อท่าน`,
    holding:
      "เมนูฉบับเต็มจะขึ้นบนเว็บไซต์เร็ว ๆ นี้ อาหารซิกเนเจอร์รอคุณอยู่ที่หน้าแรกแล้ว และสอบถามเมนูอื่น ๆ ได้ทางโทรศัพท์",
    signature: "ซิกเนเจอร์",
    signatureTitle: "อาหารที่ร้านมีชื่อเสียง",
    footnote: "ราคาเป็นเงินบาท กรุณาแจ้งเรื่องอาหารที่แพ้เมื่อทำการจอง",
    reserve: "จองโต๊ะ",
    call: "โทรหาร้าน",
    home: "กลับสู่หน้าแรก",
  },
} as const;

/**
 * schema.org Menu: every section and dish, with its price in baht. A dish the
 * card prints with two prices (by choice or size) gets two offers; a dish
 * with no price gets none, rather than an invented one.
 */
function menuSchema(lang: Lang) {
  const th = lang === "th";
  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    "@id": `${absolute(pathFor(lang, "/menu"))}#menu`,
    name: th ? `เมนู ${HOUSE.name}` : `${HOUSE.name} menu`,
    inLanguage: th ? "th" : "en",
    url: absolute(pathFor(lang, "/menu")),
    mainEntityOfPage: absolute(pathFor(lang, "/menu")),
    isPartOf: { "@id": `${SITE_URL}/#restaurant` },
    hasMenuSection: MENU.filter((s) => s.dishes.length > 0).map((section) => ({
      "@type": "MenuSection",
      name: th ? (SECTION_TH[section.title] ?? section.title) : section.title,
      hasMenuItem: section.dishes.map((dish) => {
        const description = th
          ? (DISH_TH[dish.name] ?? dish.description)
          : dish.description;
        const prices =
          dish.price === undefined
            ? []
            : Array.isArray(dish.price)
              ? dish.price
              : [dish.price];
        return {
          "@type": "MenuItem",
          name: dish.name,
          ...(description ? { description } : {}),
          ...(prices.length
            ? {
                offers: prices.map((price) => ({
                  "@type": "Offer",
                  price,
                  priceCurrency: "THB",
                })),
              }
            : {}),
        };
      }),
    })),
  };
}

export default function MenuView({ lang }: { lang: Lang }) {
  const published = menuIsPublished();
  const t = COPY[lang];
  const th = lang === "th";

  return (
    <main className="min-h-svh bg-umber-deep px-6 py-10 sm:py-14">
      <TrackView event="view_menu" />
      <script
        type="application/ld+json"
        // Built from lib/menu.ts — the same dishes and prices as on screen.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(menuSchema(lang)) }}
      />
      <PageLangSwitch lang={lang} path="/menu" />
      <div className="mx-auto mt-10 max-w-2xl sm:mt-14">
        <header className="text-center">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-6 font-serif text-3xl text-parchment sm:text-4xl">
            {published ? t.title : t.holdingTitle}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-cream/70">
            {published ? t.intro : t.holding}
          </p>
        </header>

        {published ? (
          <div className="mt-16 space-y-14">
            {MENU.filter((s) => s.dishes.length > 0).map((section) => (
              <section key={section.title}>
                <h2 className="border-b border-gold/20 pb-3 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold">
                  {th ? (SECTION_TH[section.title] ?? section.title) : section.title}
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
                              title={t.signatureTitle}
                            >
                              {t.signature}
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
                          {th ? (DISH_TH[dish.name] ?? dish.description) : dish.description}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <p className="border-t border-gold/15 pt-6 text-center font-sans text-xs leading-relaxed text-cream/55">
              {th ? MENU_FOOTNOTE_TH : MENU_FOOTNOTE ?? t.footnote}
            </p>
          </div>
        ) : null}

        <div className="mt-16 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/reservation"
            className="inline-flex min-h-11 items-center border border-gold/60 bg-gold/10 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            {t.reserve}
          </Link>
          <a
            href={`tel:${HOUSE.phoneHref}`}
            className="inline-flex min-h-11 items-center border border-gold/40 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            {t.call}
          </a>
          <Link
            href={pathFor(lang, "/")}
            className="inline-flex min-h-11 items-center px-2 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-cream/60 transition-colors duration-500 hover:text-parchment"
          >
            {t.home}
          </Link>
        </div>
      </div>
    </main>
  );
}
