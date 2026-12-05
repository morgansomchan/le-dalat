import Link from "next/link";
import PageLangSwitch from "@/components/PageLangSwitch";
import { HOUSE } from "@/lib/house";
import type { Lang } from "@/lib/i18n";
import { pathFor } from "@/lib/lang-path";

/**
 * The house's story in plain text (/about, /th/about).
 *
 * Every claim here already appears on the homepage. CLAUDE.md holds all story
 * content as PLACEHOLDER until the family approves it, so this page repeats
 * only what the house already says in public and invents no further history.
 * Thai: first translation, awaiting a native speaker's read (lib/i18n.tsx).
 */
const COPY = {
  en: {
    eyebrow: "Our Story",
    title: `A table set in ${HOUSE.founded}, never cleared.`,
    paras: [
      `Madame Hoa Ly welcomed her first guests in ${HOUSE.founded}, opening ${HOUSE.name} on Sukhumvit Soi 23 as Bangkok’s pioneer upscale Vietnamese restaurant. The house has stayed where she put it.`,
      "It is a wooden villa behind green gates, with a garden that the traffic on Sukhumvit never quite reaches. Guests who have been coming for decades still ask for the same tables. Three generations of the family will say good evening.",
      `The kitchen cooks Vietnamese food as the family has always served it — lunch and dinner, every day, at around ${HOUSE.priceRangeText} a person.`,
    ],
    closing: "One house, one address. There is no second branch.",
    reserve: "Reserve a table",
    menu: "The menu",
    visit: "Visit us",
  },
  th: {
    eyebrow: "เรื่องราวของเรา",
    title: `โต๊ะที่จัดไว้ตั้งแต่ปี ${HOUSE.founded} และไม่เคยเก็บ`,
    paras: [
      `มาดามฮัวลีต้อนรับแขกกลุ่มแรกในปี ${HOUSE.founded} เมื่อเปิดร้าน ${HOUSE.name} ในซอยสุขุมวิท 23 ในฐานะร้านอาหารเวียดนามระดับไฮเอนด์แห่งแรกของกรุงเทพฯ และร้านก็ยังคงอยู่ ณ ที่ที่เธอวางไว้`,
      "เรือนไม้หลังประตูรั้วสีเขียว กับสวนที่ความวุ่นวายของถนนสุขุมวิทเข้ามาไม่ถึง แขกที่มาร้านนี้มานานหลายสิบปียังคงขอนั่งโต๊ะเดิม และครอบครัวสามรุ่นพร้อมกล่าวต้อนรับคุณ",
      "ครัวของเราปรุงอาหารเวียดนามแบบที่ครอบครัวเสิร์ฟมาโดยตลอด เปิดทั้งมื้อกลางวันและมื้อค่ำทุกวัน ประมาณ 600–1,600 บาทต่อท่าน",
    ],
    closing: "หนึ่งร้าน หนึ่งที่อยู่ ไม่มีสาขาอื่น",
    reserve: "จองโต๊ะ",
    menu: "เมนู",
    visit: "การเดินทาง",
  },
} as const;

export default function AboutView({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <main className="min-h-svh bg-umber-deep px-6 py-10 sm:py-14">
      <PageLangSwitch lang={lang} path="/about" />
      <div className="mx-auto mt-10 max-w-2xl sm:mt-14">
        <header className="text-center">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-6 font-serif text-3xl text-parchment sm:text-4xl">
            {t.title}
          </h1>
        </header>

        <div className="mt-14 space-y-6 text-[0.9375rem] leading-relaxed text-cream/75">
          {t.paras.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="font-serif text-base italic text-gold/85">{t.closing}</p>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-center gap-4 border-t border-gold/15 pt-10">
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
          <Link
            href={pathFor(lang, "/contact")}
            className="inline-flex min-h-11 items-center px-2 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-cream/60 transition-colors duration-500 hover:text-parchment"
          >
            {t.visit}
          </Link>
        </div>
      </div>
    </main>
  );
}
