import Link from "next/link";
import PageLangSwitch from "@/components/PageLangSwitch";
import { HOUSE } from "@/lib/house";
import type { Lang } from "@/lib/i18n";

/**
 * Address, hours and the house line, as text a crawler can read (/contact,
 * /th/contact). Every fact comes from lib/house.ts, the same source as the
 * JSON-LD and llms.txt. Thai: first translation, awaiting a native read.
 */
const COPY = {
  en: {
    eyebrow: "Visit Us",
    title: "One house, on Soi 23.",
    intro: `${HOUSE.name} has one address and one telephone number. Anything else you may have been given is not the house.`,
    address: "Address",
    landmark: "A wooden villa behind green gates. Look for the garden.",
    telephone: "Telephone",
    local: `${HOUSE.phoneLocal} within Thailand`,
    hours: "Hours",
    lunch: "Lunch",
    dinner: "Dinner",
    daily: "Every day. Last booking 13:30 · 21:30.",
    elsewhere: "Elsewhere",
    reserve: "Reserve a table",
    call: "Call the house",
    line: "Message on LINE",
    directions: "Directions",
  },
  th: {
    eyebrow: "การเดินทาง",
    title: "หนึ่งเดียว ในซอยสุขุมวิท 23",
    intro: `${HOUSE.name} มีที่อยู่เดียวและหมายเลขโทรศัพท์เดียว หากได้รับข้อมูลอื่น นั่นไม่ใช่ร้านของเรา`,
    address: "ที่อยู่",
    landmark: "เรือนไม้หลังประตูรั้วสีเขียว มองหาสวน",
    telephone: "โทรศัพท์",
    local: `${HOUSE.phoneLocal} (ภายในประเทศไทย)`,
    hours: "เวลาเปิดบริการ",
    lunch: "มื้อกลางวัน",
    dinner: "มื้อค่ำ",
    daily: "เปิดทุกวัน รับจองรอบสุดท้าย 13:30 น. และ 21:30 น.",
    elsewhere: "ช่องทางอื่น",
    reserve: "จองโต๊ะ",
    call: "โทรหาร้าน",
    line: "ทักแชททาง LINE",
    directions: "เส้นทาง",
  },
} as const;

const linkCls = "transition-colors hover:text-parchment";

export default function ContactView({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const { hours } = HOUSE;
  const suffix = lang === "th" ? " น." : "";
  const rows = [
    {
      label: t.address,
      body: (
        <>
          <a href={HOUSE.maps} target="_blank" rel="noopener noreferrer" className={linkCls} lang="en">
            {HOUSE.address.street}
          </a>
          <span className="block text-cream/45" lang="en">
            {HOUSE.address.locality}, {HOUSE.address.region} {HOUSE.address.postalCode}
          </span>
          <span className="mt-1 block text-cream/45">{t.landmark}</span>
        </>
      ),
    },
    {
      label: t.telephone,
      body: (
        <>
          <a href={`tel:${HOUSE.phoneHref}`} className={linkCls}>
            {HOUSE.phone}
          </a>
          <span className="block text-cream/45">{t.local}</span>
        </>
      ),
    },
    {
      label: t.hours,
      body: (
        <>
          {t.lunch} {hours.lunch.opens}&ndash;{hours.lunch.closes}
          {suffix}
          <span className="block">
            {t.dinner} {hours.dinner.opens}&ndash;{hours.dinner.closes}
            {suffix}
          </span>
          <span className="block text-cream/45">{t.daily}</span>
        </>
      ),
    },
    {
      label: t.elsewhere,
      body: (
        <span lang="en">
          <a href={HOUSE.social.facebook} target="_blank" rel="noopener noreferrer" className={linkCls}>
            Facebook
          </a>
          {" · "}
          <a href={HOUSE.social.instagram} target="_blank" rel="noopener noreferrer" className={linkCls}>
            Instagram
          </a>
          {" · "}
          <a href={HOUSE.social.line} target="_blank" rel="noopener noreferrer" className={linkCls}>
            LINE
          </a>
        </span>
      ),
    },
  ];

  return (
    <main className="min-h-svh bg-umber-deep px-6 py-10 sm:py-14">
      <PageLangSwitch lang={lang} path="/contact" />
      <div className="mx-auto mt-10 max-w-2xl sm:mt-14">
        <header className="text-center">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-6 font-serif text-3xl text-parchment sm:text-4xl">{t.title}</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-cream/70">{t.intro}</p>
        </header>

        <dl className="mt-14 divide-y divide-gold/12 border-y border-gold/15">
          {rows.map((row) => (
            <div key={row.label} className="grid grid-cols-1 gap-1 py-6 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="font-sans text-[0.625rem] tracking-[0.25em] uppercase text-gold/80">{row.label}</dt>
              <dd className="font-sans text-sm leading-relaxed text-cream/75">{row.body}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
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
          <a
            href={HOUSE.social.line}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center border border-gold/40 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            {t.line}
          </a>
          <a
            href={HOUSE.maps}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center px-2 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-cream/60 transition-colors duration-500 hover:text-parchment"
          >
            {t.directions}
          </a>
        </div>
      </div>
    </main>
  );
}
