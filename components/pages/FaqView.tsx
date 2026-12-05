import Link from "next/link";
import PageLangSwitch from "@/components/PageLangSwitch";
import { HOUSE, absolute } from "@/lib/house";
import { ANSWERED } from "@/lib/faq";
import type { Lang } from "@/lib/i18n";
import { pathFor } from "@/lib/lang-path";

/** Questions guests ask (/faq, /th/faq). Answers: lib/faq.ts */
const COPY = {
  en: {
    eyebrow: "Questions",
    title: "Before you come",
    intro: `Anything not here, the house will answer by telephone on ${HOUSE.phone}.`,
    reserve: "Reserve a table",
    visit: "Visit us",
  },
  th: {
    eyebrow: "คำถามที่พบบ่อย",
    title: "ก่อนมาที่ร้าน",
    intro: `หากมีคำถามอื่น สอบถามร้านได้ทางโทรศัพท์ ${HOUSE.phone}`,
    reserve: "จองโต๊ะ",
    visit: "การเดินทาง",
  },
} as const;

function faqSchema(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${absolute(pathFor(lang, "/faq"))}#faq`,
    inLanguage: lang,
    mainEntity: ANSWERED.map((f) => ({
      "@type": "Question",
      name: f.q[lang],
      acceptedAnswer: { "@type": "Answer", text: f.a[lang] },
    })),
  };
}

export default function FaqView({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <main className="min-h-svh bg-umber-deep px-6 py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(lang)) }}
      />
      <PageLangSwitch lang={lang} path="/faq" />
      <div className="mx-auto mt-10 max-w-2xl sm:mt-14">
        <header className="text-center">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-6 font-serif text-3xl text-parchment sm:text-4xl">{t.title}</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-cream/70">{t.intro}</p>
        </header>

        <dl className="mt-14 divide-y divide-gold/12 border-y border-gold/15">
          {ANSWERED.map((f) => (
            <div key={f.q.en} className="py-6">
              <dt className="font-serif text-lg text-parchment">{f.q[lang]}</dt>
              <dd className="mt-2 font-sans text-sm leading-relaxed text-cream/75">{f.a[lang]}</dd>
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
          <Link
            href={pathFor(lang, "/contact")}
            className="inline-flex min-h-11 items-center border border-gold/40 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            {t.visit}
          </Link>
        </div>
      </div>
    </main>
  );
}
