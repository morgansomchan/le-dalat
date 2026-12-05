import Image from "next/image";
import Link from "next/link";
import PageLangSwitch from "@/components/PageLangSwitch";
import { HOUSE } from "@/lib/house";
import type { Lang } from "@/lib/i18n";
import { pathFor } from "@/lib/lang-path";
import { MENU, formatPrice } from "@/lib/menu";
import { DISH_TH } from "@/lib/menu-th";

/**
 * Pho at Le Dalat (/pho, /th/pho).
 *
 * Built only from the card: the bowls are every dish in lib/menu.ts whose name
 * begins "Pho", with the card's own descriptions and prices, so the page can
 * never drift from the menu. The opening line is the Wagyu Pho story already
 * on the homepage. Nothing about the broth's recipe or history is claimed
 * beyond that. Thai: first translation, awaiting a native read.
 */
const PHO = MENU.flatMap((s) => s.dishes).filter((d) => /^pho\b/i.test(d.name));

const COPY = {
  en: {
    eyebrow: "Pho at Le Dalat",
    title: "Pho, on Sukhumvit Soi 23",
    intro:
      "Vietnam’s iconic noodle soup, featuring a slow-simmered aromatic broth, rice noodles, fresh herbs, and premium Wagyu beef.",
    alt: "A bowl of Wagyu pho at Le Dalat, with fresh herbs on the side",
    bowls: "The bowls on the card",
    hours: `Served at lunch (${HOUSE.hours.lunch.opens}–${HOUSE.hours.lunch.closes}) and dinner (${HOUSE.hours.dinner.opens}–${HOUSE.hours.dinner.closes}), every day. Prices in Thai baht.`,
    reserve: "Reserve a table",
    menu: "The full menu",
  },
  th: {
    eyebrow: "เฝอที่ Le Dalat",
    title: "เฝอ ในซอยสุขุมวิท 23",
    intro:
      "ก๋วยเตี๋ยวน้ำอันเป็นสัญลักษณ์ของเวียดนาม น้ำซุปเคี่ยวช้าหอมกรุ่น เส้นก๋วยเตี๋ยว สมุนไพรสด และเนื้อวากิวชั้นดี",
    alt: "เฝอเนื้อวากิวที่ Le Dalat พร้อมผักสมุนไพรสด",
    bowls: "เฝอในเมนูของเรา",
    hours: `เสิร์ฟทั้งมื้อกลางวัน (${HOUSE.hours.lunch.opens}–${HOUSE.hours.lunch.closes} น.) และมื้อค่ำ (${HOUSE.hours.dinner.opens}–${HOUSE.hours.dinner.closes} น.) ทุกวัน ราคาเป็นเงินบาท`,
    reserve: "จองโต๊ะ",
    menu: "เมนูทั้งหมด",
  },
} as const;

export default function PhoView({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const th = lang === "th";
  return (
    <main className="min-h-svh bg-umber-deep px-6 py-10 sm:py-14">
      <PageLangSwitch lang={lang} path="/pho" />
      <div className="mx-auto mt-10 max-w-2xl sm:mt-14">
        <header className="text-center">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-6 font-serif text-3xl text-parchment sm:text-4xl">{t.title}</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-cream/70">{t.intro}</p>
        </header>

        <figure className="relative mt-12 aspect-[4/3] overflow-hidden border border-gold/15">
          <Image
            src="/web_assets/Food/Copy of Le Dalat_20Oct20256572.jpg"
            alt={t.alt}
            fill
            priority
            sizes="(min-width: 672px) 672px, 100vw"
            className="object-cover"
          />
        </figure>

        <section className="mt-14">
          <h2 className="border-b border-gold/20 pb-3 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold">
            {t.bowls}
          </h2>
          <ul className="mt-6 space-y-6">
            {PHO.map((dish) => (
              <li key={dish.name}>
                <div className="flex items-baseline gap-3">
                  <h3 className="font-serif text-lg text-parchment" lang="vi">
                    {dish.name}
                  </h3>
                  <span aria-hidden className="h-px flex-1 translate-y-[-0.2em] bg-gold/15" />
                  {dish.price !== undefined ? (
                    <span className="font-sans text-sm text-cream/75">{formatPrice(dish.price)}</span>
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
          <p className="mt-8 border-t border-gold/15 pt-6 text-center font-sans text-xs leading-relaxed text-cream/55">
            {t.hours}
          </p>
        </section>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/reservation"
            className="inline-flex min-h-11 items-center border border-gold/60 bg-gold/10 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            {t.reserve}
          </Link>
          <Link
            href={pathFor(lang, "/menu")}
            className="inline-flex min-h-11 items-center border border-gold/40 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            {t.menu}
          </Link>
        </div>
      </div>
    </main>
  );
}
