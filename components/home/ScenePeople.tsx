"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/lib/i18n";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scene 5 — The people of the house (design_brief.md §3, scene 5).
 * A large group photograph first — the whole house together — then four
 * team portraits in arched frames echoing the villa's moon-gate window.
 * Warm, human, slightly mischievous.
 * Ground travels royal (from scene 4) back into act-two brown.
 */

/*
 * House team — names and roles provided by the family (Aug 2026).
 * Photos swappable from web_assets/"People of Le Dalat".
 */

const GROUP_PHOTO = {
  photo: "/web_assets/People of Le Dalat/Copy of Le Dalat_20Oct20250332.jpg",
  caption: "The house, assembled",
};

const PEOPLE = [
  {
    photo: "/web_assets/People of Le Dalat/Copy of LeDalat_Jan93084.jpg",
    name: "P'Thip",
    description:
      "The Head of Service, creating lasting relationships by making every guest feel like family.",
  },
  {
    photo: "/web_assets/People of Le Dalat/Copy of LeDalat_Jan91039 3.jpg",
    name: "Micky",
    description:
      "The General Manager, preserving Madame Hoa Ly’s legacy and the authentic traditions of Le Dalat.",
  },
  {
    photo: "/web_assets/People of Le Dalat/Copy of LeDalat_Jan93109.jpg",
    name: "P'A",
    description:
      "The Beverage Manager, crafting every drink with sincerity, care, and a personal touch.",
  },
  {
    photo: "/web_assets/People of Le Dalat/Copy of LeDalat_Jan92064.jpg",
    name: "P'Vee",
    description:
      "The Head Chef, preserving generations of Vietnamese recipes with over 40 years of culinary expertise.",
  },
];

/**
 * Thai, in PEOPLE order. Names stay as the house writes them.
 * Thai: first translation, awaiting a native speaker's read (lib/i18n.tsx).
 */
const PEOPLE_TH = [
  "หัวหน้าฝ่ายบริการ ผู้สร้างความสัมพันธ์ที่ยั่งยืน ด้วยการดูแลแขกทุกท่านเหมือนคนในครอบครัว",
  "ผู้จัดการทั่วไป ผู้รักษามรดกของมาดามฮัวลีและธรรมเนียมดั้งเดิมของ Le Dalat",
  "ผู้จัดการฝ่ายเครื่องดื่ม ผู้รังสรรค์เครื่องดื่มทุกแก้วด้วยความจริงใจ ความใส่ใจ และเอกลักษณ์เฉพาะตัว",
  "หัวหน้าเชฟ ผู้สืบทอดสูตรอาหารเวียดนามหลายชั่วอายุคน ด้วยประสบการณ์ด้านการทำอาหารกว่า 40 ปี",
];

const COPY = {
  en: {
    section: "The people of the house",
    eyebrow: "IV · The People of the House",
    head: "Three generations will say",
    headEm: "good evening.",
    group: GROUP_PHOTO.caption,
  },
  th: {
    section: "ผู้คนของบ้าน",
    eyebrow: "IV · ผู้คนของบ้าน",
    head: "สามรุ่นของครอบครัว",
    headEm: "พร้อมกล่าวต้อนรับคุณ",
    group: "ทุกคนในบ้าน พร้อมหน้ากัน",
  },
} as const;

export default function ScenePeople() {
  const scope = useRef<HTMLElement>(null);
  const lang = useLang();
  const t = COPY[lang];
  const people =
    lang === "th"
      ? PEOPLE.map((p, i) => ({ ...p, description: PEOPLE_TH[i] ?? p.description }))
      : PEOPLE;

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-people-head] > *", {
        autoAlpha: 0,
        y: 32,
        duration: 1.4,
        ease: "power2.out",
        stagger: 0.15,
        scrollTrigger: {
          trigger: "[data-people-head]",
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from("[data-people-group]", {
        autoAlpha: 0,
        y: 44,
        duration: 1.6,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "[data-people-group]",
          start: "top 78%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from("[data-people-portrait]", {
        autoAlpha: 0,
        y: 48,
        duration: 1.5,
        ease: "power2.out",
        stagger: 0.16,
        scrollTrigger: {
          trigger: "[data-people-grid]",
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });
    }, scope);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={scope}
      id="people"
      aria-label={t.section}
      className="people-scene px-6 pt-28 pb-[calc(8rem+var(--scene-edge-blend))] sm:pt-40 sm:pb-[calc(10rem+var(--scene-edge-blend))]"
    >
      <div className="relative z-[3] mx-auto max-w-6xl">
        <div data-people-head className="mx-auto max-w-2xl sm:text-center">
          <p className="eyebrow">{t.eyebrow}</p>
          {/* Voice reference from the brief; "three generations" awaits approval */}
          <h2 className="mt-6 font-serif text-[clamp(2.25rem,9.5vw,2.75rem)] leading-[1.12] text-balance text-parchment sm:text-5xl sm:leading-tight">
            {t.head}{" "}
            <em className="text-clay">{t.headEm}</em>
          </h2>
        </div>

        {/* The whole house together, in front of the photograph wall */}
        <figure data-people-group className="mx-auto mt-16 max-w-3xl sm:mt-24">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-[0_18px_50px_-12px_rgba(0,0,0,0.5)] sm:rounded-3xl">
            <Image
              src={GROUP_PHOTO.photo}
              alt={t.group}
              fill
              sizes="(min-width: 640px) 48rem, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-4 text-center">
            <span className="font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-cream/70">
              {t.group}
            </span>
          </figcaption>
        </figure>

        <div
          data-people-grid
          className="mt-20 grid gap-12 sm:mt-28 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4"
        >
          {people.map((person) => (
            <figure
              key={person.photo}
              data-people-portrait
              className="mx-auto w-full max-w-[19rem] sm:max-w-none"
            >
              {/* Moon-gate arch: full-round top echoing the villa's window */}
              <div className="relative aspect-[7/10] overflow-hidden rounded-t-full ring-1 ring-gold/30">
                <Image
                  src={person.photo}
                  alt={person.name}
                  fill
                  sizes="(min-width: 640px) 20vw, 65vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="relative z-[1] mt-4 text-center">
                <span className="font-sans text-[0.625rem] tracking-[0.2em] uppercase text-cream/80">
                  {person.name}
                </span>
                <p className="people-scene__bio mt-2 font-serif text-sm leading-relaxed text-pretty text-cream/65 sm:text-[0.9375rem]">
                  {person.description}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
