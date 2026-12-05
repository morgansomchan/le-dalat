"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/lib/i18n";

gsap.registerPlugin(ScrollTrigger);

/*
 * Swappable image slots — recast from the photo bank by changing one line.
 * (Gate shots carry their own medallion, so they live in stage 2 where no
 * logo overlays them.)
 */
const HERO_IMAGE =
  "/web_assets/interior-exterior/Copy of Le Dalat_20Oct20250002.JPG";
const THRESHOLD_IMAGE =
  "/web_assets/interior-exterior/Copy of Le Dalat_20Oct20253072.jpg";

/**
 * Scenes 1 + 2 — Arrival and The threshold (design_brief.md §3).
 * One pinned stage: the villa holds the viewport, then scroll CROSSFADES
 * it into the gates — no scrolling boundary between the two full-bleed
 * images (user direction). The persistent header floats above both.
 * Under prefers-reduced-motion the stage degrades to two plain stacked
 * full-viewport sections.
 */
/** Thai: first translation, awaiting a native speaker's read (lib/i18n.tsx). */
const COPY = {
  en: {
    section: "Arrival and the threshold",
    heroAlt:
      "The wooden villa and garden of Le Dalat on Sukhumvit Soi 23, Bangkok, lit at dusk",
    line: "a hidden garden on Sukhumvit Soi 23, for over 40 years",
    enter: "Enter",
    gatesAlt: "The green gates and entrance path leading into Le Dalat's garden",
    left: "You have left Bangkok.",
    gates:
      "Behind the green gates, a wooden house and its garden keep their own time.",
  },
  th: {
    section: "การมาถึงและประตูบ้าน",
    heroAlt:
      "เรือนไม้และสวนของLe Dalat ในซอยสุขุมวิท 23 กรุงเทพฯ ยามพลบค่ำ",
    line: "สวนที่ซ่อนอยู่ในซอยสุขุมวิท 23 มากว่า 40 ปี",
    enter: "เข้าสู่บ้าน",
    gatesAlt: "ประตูรั้วสีเขียวและทางเดินเข้าสู่สวนของLe Dalat",
    left: "คุณได้ทิ้งกรุงเทพฯ ไว้ข้างหลังแล้ว",
    gates:
      "หลังประตูรั้วสีเขียว เรือนไม้และสวนแห่งนี้ดำเนินไปตามจังหวะเวลาของตัวเอง",
  },
} as const;

export default function SceneOpening() {
  const scope = useRef<HTMLElement>(null);
  const t = COPY[useLang()];

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // The words settle themselves, in CSS (app/globals.css, arrival-rise).
      // Nothing here touches them on load — only the scroll fade-out below.

      // Hero: settle in, then a visible breathe (zoom in / zoom out)
      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .from("[data-arrival-zoom]", { scale: 1.14, duration: 2.2 })
        .to(
          "[data-arrival-zoom]",
          {
            scale: 1.11,
            duration: 5.5,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          },
          "-=0.3",
        );

      gsap.to("[data-threshold-kb]", {
        scale: 1.1,
        duration: 6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: 0.5,
      });

      // Pin the stage and crossfade villa → gates.
      // The geometry — 100svh, both stages absolute, the z-order that lets
      // stage 2 cover stage 1's text — now lives in app/globals.css. Writing
      // it here meant the hero was laid out twice: once at first paint, and
      // again when this ran. The second pass repainted the headline, and that
      // repaint was what LCP was measuring. Only the starting opacity is set
      // here, because the crossfade below needs an inline value to tween from.
      gsap.set("[data-open-stage2]", { autoAlpha: 0 });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: scope.current,
            start: "top top",
            end: () => "+=" + window.innerHeight * 1.3,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })
        .to({}, { duration: 0.3 }) // dwell on the villa
        // fromTo, not to: a .to() tween READS the element's current opacity to
        // use as its start, and it reads it while the CSS arrival reveal is
        // still mid-flight — capturing ~0 and then writing visibility:hidden at
        // scroll progress 0, which blanked the name of the house at the top of
        // the page. Stating the start value outright means GSAP never samples.
        .fromTo(
          "[data-arrival-wordmark]",
          { autoAlpha: 1 },
          { autoAlpha: 0, duration: 0.3, ease: "none", immediateRender: false },
        )
        // The line and the cue are NOT held back the same way. With
        // immediateRender:false GSAP records their starting values the first
        // time ScrollTrigger renders the timeline — which happens while their
        // CSS rise is still in its delay, at opacity 0 — and on the way back
        // to progress 0 it writes that 0 back inline, with visibility:hidden.
        // The italic line and the "Enter" cue were invisible at the top of the
        // page because of it. Rendering the from-state now writes opacity 1
        // inline; the running CSS animation outranks inline styles until it
        // ends, so the rise still plays. Neither element is the LCP.
        .fromTo(
          "[data-arrival-line], [data-arrival-cue]",
          { autoAlpha: 1 },
          { autoAlpha: 0, duration: 0.3, ease: "none" },
          "<",
        )
        .to(
          "[data-open-stage2]",
          { autoAlpha: 1, duration: 0.45, ease: "none" },
          "-=0.15",
        )
        .fromTo(
          "[data-threshold-image]",
          { scale: 1.1 },
          { scale: 1, duration: 0.6, ease: "none" },
          "<",
        )
        .from(
          "[data-threshold-copy] > *",
          { autoAlpha: 0, y: 16, duration: 0.5, stagger: 0.05, ease: "power2.out" },
          "-=0.28",
        )
        .to({}, { duration: 0.4 }); // dwell on the gates
    }, scope);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={scope}
      id="arrival"
      className="relative"
      aria-label={t.section}
    >
      {/* Stage 1 — Arrival: the villa, the name, one whispered line */}
      <div
        data-open-stage1
        className="relative flex min-h-svh flex-col overflow-hidden bg-navy-deep"
      >
        <div
          data-arrival-zoom
          aria-hidden
          className="absolute inset-0 will-change-transform"
        >
          <Image
            src={HERO_IMAGE}
            alt={t.heroAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(6,14,28,0.47)_0%,rgba(6,14,28,0.17)_38%,rgba(6,14,28,0.29)_62%,rgba(6,14,28,0.5)_100%)]"
        />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pt-16">
          <div className="max-w-xl text-center">
            <h1
              lang="en"
              data-arrival-wordmark
              className="font-serif text-[clamp(3.25rem,11vw,7.5rem)] leading-none tracking-[0.1em] uppercase text-parchment"
            >
              Le Dalat
            </h1>
            {/* Soi 23 and 40+ years are documented facts (CLAUDE.md); never a founding year */}
            <p
              data-arrival-line
              className="mt-6 font-serif text-lg italic leading-relaxed text-cream/90 sm:text-xl"
            >
              {t.line}
            </p>
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center pb-8">
          <div data-arrival-cue className="flex flex-col items-center gap-3">
            <span className="font-sans text-[0.625rem] tracking-[0.3em] uppercase text-cream/60">
              {t.enter}
            </span>
            <span aria-hidden className="h-10 w-px bg-gold/60" />
          </div>
        </div>
      </div>

      {/* Stage 2 — The threshold: the gates surface over the villa */}
      <div
        data-open-stage2
        className="relative flex min-h-svh items-center justify-center overflow-hidden bg-navy-deep"
      >
        <div
          data-threshold-image
          aria-hidden
          className="absolute inset-0 will-change-transform"
        >
          <div
            data-threshold-kb
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src={THRESHOLD_IMAGE}
              alt={t.gatesAlt}
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </div>
        {/* Bottom lands on navy-deep for the scroll-out into scene 3 */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(6,14,28,0.42)_0%,rgba(6,14,28,0.38)_22%,rgba(6,14,28,0.52)_48%,rgba(6,14,28,0.45)_62%,rgba(6,14,28,0.68)_82%,var(--color-navy-deep)_100%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_42%,rgba(6,14,28,0.72)_0%,transparent_68%)]"
        />

        <div
          data-threshold-copy
          className="relative z-10 max-w-xl px-6 text-center [text-shadow:0_2px_28px_rgba(6,14,28,0.92)]"
        >
          <h2 className="font-serif text-4xl leading-tight text-parchment sm:text-6xl">
            {t.left}
          </h2>
          {/* Green gates, wooden house, garden, Soi 23 — documented facts; phrasing is ours */}
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-cream sm:text-xl">
            {t.gates}
          </p>
        </div>
      </div>

      {/* Reserve + menu live in HomeSiteHeader (fixed over full scroll) */}
    </section>
  );
}
