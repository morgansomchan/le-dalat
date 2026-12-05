"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { localePath, useLang } from "@/lib/i18n";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scene 4 — The signature dishes (design_brief.md §3, scene 4).
 * A pinned deck: the section holds the viewport and scroll crossfades
 * between the four dishes in place — one dish at a time, progress dashes
 * below. Under prefers-reduced-motion the deck degrades to a plain
 * stacked flow (no pin, everything visible).
 */

/*
 * Dish copy — family-provided descriptions (Aug 2026). Images are swappable.
 *
 * VIDEOS — the *-web.mp4 files are 540p re-encodes cut from the originals
 * in web_assets/videos (source files untouched):
 *   standing-fish-web.mp4  ← "Post 1- Standing Fish" (full)
 *   wagyu-pho-web.mp4      ← "#3 - If you love x, you'll love y" (5s–18s)
 *   bo-nuong-web.mp4       ← "#1 - Must Try Menu Guide" (0s–31s)
 * They carry baked-in Thai subtitles; treat as placeholder cuts until
 * English/clean versions are provided.
 */
type DishAtmosphere = "fish" | "pho" | "bo" | "crepes";

type Dish = {
  name: string;
  story: string;
  photos: string[];
  /**
   * The still shown before the clip plays. A <video> poster cannot go
   * through next/image, so it would otherwise load the full-width dish
   * photograph — half a megabyte of landscape JPEG to fill a 9:16 frame.
   * These are cut to the frame's shape and size instead.
   */
  poster?: string;
  video?: string;
  videoCaption?: string;
  atmosphere: DishAtmosphere;
};

const DISH_GROUND_VAR: Record<DishAtmosphere, string> = {
  fish: "--color-dish-fish-blue",
  pho: "--color-dish-pho-gold",
  bo: "--color-dish-burgundy",
  crepes: "--color-dish-crepe-cream",
};

function readDishGroundColors(): Record<DishAtmosphere, string> {
  const root = getComputedStyle(document.documentElement);
  return (Object.keys(DISH_GROUND_VAR) as DishAtmosphere[]).reduce(
    (acc, key) => {
      acc[key] = root.getPropertyValue(DISH_GROUND_VAR[key]).trim();
      return acc;
    },
    {} as Record<DishAtmosphere, string>,
  );
}

/**
 * Three plates for the full-menu panel, from the Food folder of the house's
 * Drive. Swappable, like every image slot.
 */
const MENU_PREVIEW = [
  {
    src: "/web_assets/Food/Copy of Le Dalat_20Oct20256537.jpg",
    alt: "Crispy fried baby crabs with a dipping sauce, on Le Dalat's blue and white plate",
  },
  {
    src: "/web_assets/Food/Copy of Le Dalat_20Oct20250005 1.jpg",
    alt: "Grilled pork skewers with lettuce, herbs and a peanut dipping sauce",
  },
  {
    src: "/web_assets/Food/Copy of Le Dalat_20Oct20250011.jpg",
    alt: "A tabletop grill with sliced beef, fresh rolls and dipping sauces",
  },
] as const;

const DISHES: Dish[] = [
  {
    name: "Standing Fish",
    story:
      "A whole fish prepared in traditional Vietnamese style, served with fresh herbs, vegetables, and dipping sauce.",
    photos: ["/web_assets/Food/Copy of Le Dalat_20Oct20257623.jpg"],
    poster: "/posters/standing-fish.jpg",
    video: "/web_assets/videos/standing-fish-web.mp4",
    videoCaption: "The standing fish, arriving table-side",
    atmosphere: "fish",
  },
  {
    name: "Wagyu Pho",
    story:
      "Vietnam’s iconic noodle soup, featuring a slow-simmered aromatic broth, rice noodles, fresh herbs, and premium Wagyu beef.",
    photos: ["/web_assets/Food/Copy of Le Dalat_20Oct20256572.jpg"],
    poster: "/posters/wagyu-pho.jpg",
    video: "/web_assets/videos/wagyu-pho-web.mp4",
    videoCaption: "Wagyu pho, at the table",
    atmosphere: "pho",
  },
  {
    name: "Bò Nướng",
    story:
      "Traditional Vietnamese grilled beef, marinated with fragrant spices and chargrilled for a smoky, savory flavor.",
    photos: ["/web_assets/Food/Copy of Le Dalat_20Oct20250012.jpg"],
    poster: "/posters/bo-nuong.jpg",
    video: "/web_assets/videos/bo-nuong-web.mp4",
    videoCaption: "Bò nướng, over the coals",
    atmosphere: "bo",
  },
  {
    name: "Vietnamese Crêpes (Bánh Xèo)",
    story:
      "A crispy turmeric-infused rice crêpe filled with shrimp, pork, and bean sprouts, wrapped in fresh herbs and dipped in fish sauce.",
    photos: ["/web_assets/Food/banh-xeo.jpg"],
    atmosphere: "crepes",
  },
];

function DishLotusMark() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="size-2.5 shrink-0 text-gold/35"
      fill="none"
    >
      <path
        d="M8 11.5c-2.2-3.2-5.5-4.5-5.5-7.2 0 2.4 2.1 4 5.5 5.5 3.4-1.5 5.5-3.1 5.5-5.5 0 2.7-3.3 4-5.5 7.2z"
        stroke="currentColor"
        strokeWidth="0.65"
      />
      <path d="M8 12.2V8.8M6.2 7.8c-.6-2.6.3-4.7 1.8-5.5M9.8 7.8c.6-2.6-.3-4.7-1.8-5.5" stroke="currentColor" strokeWidth="0.5" />
    </svg>
  );
}

/**
 * Thai, keyed by the English dish name; the Vietnamese names stay as they are.
 * Thai: first translation, awaiting a native speaker's read (lib/i18n.tsx).
 */
const DISHES_TH: Record<string, { name?: string; story: string; videoCaption?: string }> = {
  "Standing Fish": {
    name: "ปลาทอดยืน (Standing Fish)",
    story:
      "ปลาทั้งตัวปรุงตามแบบเวียดนามดั้งเดิม เสิร์ฟพร้อมสมุนไพรสด ผัก และน้ำจิ้ม",
    videoCaption: "ปลาทอดยืน เสิร์ฟถึงโต๊ะ",
  },
  "Wagyu Pho": {
    name: "เฝอเนื้อวากิว (Wagyu Pho)",
    story:
      "ก๋วยเตี๋ยวน้ำอันเป็นสัญลักษณ์ของเวียดนาม น้ำซุปเคี่ยวช้าหอมกรุ่น เส้นก๋วยเตี๋ยว สมุนไพรสด และเนื้อวากิวชั้นดี",
    videoCaption: "เฝอเนื้อวากิว ที่โต๊ะอาหาร",
  },
  "Bò Nướng": {
    name: "บ๋อเนือง เนื้อย่าง (Bò Nướng)",
    story:
      "เนื้อย่างแบบเวียดนามดั้งเดิม หมักเครื่องเทศหอม แล้วย่างบนเตาถ่านจนได้กลิ่นควันและรสกลมกล่อม",
    videoCaption: "บ๋อเนือง บนเตาถ่าน",
  },
  "Vietnamese Crêpes (Bánh Xèo)": {
    name: "ขนมเบื้องญวน (Bánh Xèo)",
    story:
      "แป้งข้าวเจ้าผสมขมิ้นทอดกรอบ สอดไส้กุ้ง หมู และถั่วงอก ห่อด้วยผักสมุนไพรสดแล้วจิ้มน้ำปลา",
  },
};

const MENU_PREVIEW_TH = [
  "ปูนาทอดกรอบกับน้ำจิ้ม บนจานลายครามสีน้ำเงินขาวของ Le Dalat",
  "หมูย่างเสียบไม้ กับผักกาดหอม สมุนไพร และน้ำจิ้มถั่ว",
  "เตาย่างบนโต๊ะ กับเนื้อสไลซ์ ปอเปี๊ยะสด และน้ำจิ้ม",
];

const COPY = {
  en: {
    section: "The signature dishes",
    eyebrow: "III · The Signature Dishes",
    head: "Four signature dishes.",
    headEm: "One enduring tradition.",
    menuTitle: "The Full Menu",
    menuLine: "Every dish the kitchen sends out, written down.",
    menuButton: "View full menu",
  },
  th: {
    section: "อาหารซิกเนเจอร์",
    eyebrow: "III · อาหารซิกเนเจอร์",
    head: "อาหารซิกเนเจอร์สี่จาน",
    headEm: "หนึ่งประเพณีที่สืบทอดมายาวนาน",
    menuTitle: "เมนูทั้งหมด",
    menuLine: "ทุกจานที่ครัวของเราปรุง บันทึกไว้ครบถ้วน",
    menuButton: "ดูเมนูทั้งหมด",
  },
} as const;

export default function SceneSignatureDishes() {
  const scope = useRef<HTMLElement>(null);
  const lang = useLang();
  const t = COPY[lang];
  const dishes =
    lang === "th"
      ? DISHES.map((d) => ({ ...d, ...(DISHES_TH[d.name] ?? {}) }))
      : DISHES;
  const menuPreview =
    lang === "th"
      ? MENU_PREVIEW.map((p, i) => ({ ...p, alt: MENU_PREVIEW_TH[i] ?? p.alt }))
      : MENU_PREVIEW;

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-dishes-head] > *", {
        autoAlpha: 0,
        y: 32,
        duration: 1.4,
        ease: "power2.out",
        stagger: 0.15,
        scrollTrigger: {
          trigger: "[data-dishes-head]",
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });

      const slides = gsap.utils.toArray<HTMLElement>("[data-dish-slide]");
      const dashes = gsap.utils.toArray<HTMLElement>("[data-dish-dash]");
      const ground = scope.current?.querySelector<HTMLElement>("[data-dish-ground]");
      const deck = scope.current?.querySelector<HTMLElement>("[data-dish-deck]");
      if (!ground || !deck) return;

      gsap.set("[data-dish-dashes]", { display: "flex" });
      gsap.set("[data-dish-slide]", { backgroundColor: "transparent" });
      slides.forEach((slide, i) => {
        gsap.set(slide, { zIndex: i === 0 ? 2 : 1, autoAlpha: i === 0 ? 1 : 0 });
      });

      // Ground colors are read once (and again on refresh), never per
      // scroll frame — getComputedStyle in onUpdate forces a style recalc
      // on every scrolled frame.
      let groundColors = readDishGroundColors();

      // Only the active dish's video plays, and only once the deck is near
      // the screen. The videos carry no autoplay and preload nothing: on
      // first load they were downloading 5+ MB beside the hero and pushing
      // mobile LCP to ~10s (live check, 5 Dec 2026). Posters stand in until
      // the guest scrolls close.
      let deckNear = false;
      let playingIdx = 0;
      const setVideoPlayback = (idx: number) => {
        playingIdx = idx;
        slides.forEach((slide, i) => {
          const video = slide.querySelector("video");
          if (!video) return;
          if (deckNear && i === idx) video.play().catch(() => {});
          else video.pause();
        });
      };

      // Discrete deck: scroll position only SELECTS a dish — each dish
      // owns an equal share of the pinned distance, and crossing a
      // boundary plays a quick fixed-clock crossfade. The scroll is never
      // written to (no snap tween), so it cannot fight Lenis, and no
      // scroll position can rest half-faded between two dishes.
      let activeIdx = 0;
      const showDish = (idx: number) => {
        if (idx === activeIdx) return;
        const from = slides[activeIdx];
        const to = slides[idx];
        activeIdx = idx;
        const onCrepes = idx === slides.length - 1;
        deck.toggleAttribute("data-last-dish", onCrepes);
        deck.toggleAttribute("data-crepe-melt", onCrepes);
        const key = to.dataset.dishAtmosphere as DishAtmosphere;
        ground.style.setProperty("--dish-ground", groundColors[key]);
        dashes.forEach((d, i) => d.classList.toggle("is-active", i === idx));
        setVideoPlayback(idx);
        gsap.set(to, { zIndex: 2 });
        gsap.set(from, { zIndex: 1 });
        gsap.to(from, {
          autoAlpha: 0,
          duration: 0.28,
          ease: "power1.in",
          overwrite: "auto",
        });
        gsap.to(to, {
          autoAlpha: 1,
          duration: 0.32,
          ease: "power1.out",
          overwrite: "auto",
        });
      };

      ground.style.setProperty("--dish-ground", groundColors.fish);
      dashes.forEach((d, i) => d.classList.toggle("is-active", i === 0));
      setVideoPlayback(0);

      ScrollTrigger.create({
        trigger: "[data-dish-deck]",
        start: "top top",
        end: () => "+=" + (slides.length - 1) * window.innerHeight,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: () => {
          groundColors = readDishGroundColors();
        },
        // Per-frame work is a single arithmetic compare; all DOM writes
        // happen only when the active dish actually changes.
        onUpdate(self) {
          showDish(
            Math.min(
              slides.length - 1,
              Math.round(self.progress * (slides.length - 1)),
            ),
          );
        },
      });

      // Created after the pin so its positions include the pin spacer.
      ScrollTrigger.create({
        trigger: scope.current,
        start: "top bottom+=50%",
        end: "bottom top",
        onToggle(self) {
          deckNear = self.isActive;
          setVideoPlayback(playingIdx);
        },
      });
    }, scope);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={scope} id="dishes" aria-label={t.section} className="dishes-scene">
      <div
        data-dishes-head
        className="dishes-scene__head relative z-[2] pt-28 pb-[calc(4rem+var(--scene-edge-blend))] sm:pt-40 sm:pb-[calc(6rem+var(--scene-edge-blend))]"
      >
        <div className="mx-auto max-w-2xl px-6 sm:text-center">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 className="mt-6 font-serif text-[clamp(2.25rem,9.5vw,2.75rem)] leading-[1.12] text-balance text-parchment sm:text-5xl sm:leading-tight">
            {t.head}{" "}
            <em className="text-clay">{t.headEm}</em>
          </h2>
        </div>
      </div>

      <div className="dishes-scene__tail">
      <div data-dish-deck className="relative z-[2] overflow-hidden">
        <div data-dish-ground aria-hidden className="absolute inset-0 z-0" />
        {dishes.map((dish) => (
          <article
            key={dish.name}
            data-dish-slide
            data-dish-atmosphere={dish.atmosphere}
            className="relative z-[1] w-full py-8 sm:py-0"
          >
            <div className="relative z-[1] mx-auto grid w-full max-w-7xl gap-7 px-6 sm:grid-cols-[0.75fr_1.25fr] sm:items-center sm:gap-10">
              <div>
                <h3 className="font-serif text-3xl text-parchment sm:text-4xl">
                  {dish.name}
                </h3>
                <div aria-hidden className="dish-title-rule">
                  <span className="dish-title-rule__line" />
                  <DishLotusMark />
                  <span className="dish-title-rule__line dish-title-rule__line--tail" />
                </div>
                <p className="mt-4 max-w-prose font-serif text-lg italic leading-relaxed text-cream/85 sm:text-xl">
                  {dish.story}
                </p>
              </div>
              <div className="flex items-start justify-center gap-3 sm:justify-end sm:gap-6">
                {dish.video && (
                  <figure className="shrink-0">
                    <div className="dish-media-frame relative aspect-[9/16] h-[min(34svh,17.5rem)] overflow-hidden rounded-2xl sm:h-[min(64svh,40rem)] sm:rounded-3xl">
                      <video
                        src={dish.video}
                        poster={dish.poster}
                        muted
                        loop
                        playsInline
                        preload="none"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </div>
                    {dish.videoCaption && (
                      <figcaption className="sr-only">{dish.videoCaption}</figcaption>
                    )}
                  </figure>
                )}
                {dish.photos.map((photo) => (
                  <div
                    key={photo}
                    className={`dish-media-frame relative overflow-hidden rounded-2xl sm:rounded-3xl ${
                      dish.video
                        ? "h-[min(34svh,17.5rem)] min-w-0 flex-1 sm:h-[min(64svh,40rem)]"
                        : dish.photos.length === 1
                          // A dish carried by a single plate photograph gets a
                          // landscape frame: the crêpe lies down, and the
                          // dipping sauce beside it is part of the dish.
                          ? "aspect-[3/2] w-[min(80vw,26rem)] shrink-0 sm:w-[min(46vw,34rem)]"
                          : "aspect-[4/5] h-[min(25svh,13rem)] shrink-0 sm:h-[min(54svh,33rem)]"
                    }`}
                  >
                    <Image
                      src={photo}
                      alt={dish.name}
                      fill
                      sizes="(min-width: 640px) 40vw, 60vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}

        <div
          data-dish-dashes
          className="absolute bottom-7 left-1/2 z-[2] hidden -translate-x-1/2 gap-2.5"
          aria-hidden
        >
          {dishes.map((dish) => (
            <span key={dish.name} data-dish-dash className="h-0.5 w-8" />
          ))}
        </div>
      </div>

      <div className="dishes-scene__fade-zone">
        <div className="dishes-scene__fade-run" aria-hidden />
        <div className="dishes-scene__outro">
          <div
            data-dishes-menu-link
            className="dishes-scene__menu px-6 pt-6 pb-24 sm:pt-10 sm:pb-32"
          >
            {/*
              The way into the full menu. It used to be one small line of
              letterspaced type on the crêpe's cream, and guests read straight
              past it. It now sits on the umber ground below the fade, set out
              the way the signature dishes are: a large title, photographs in
              the same lifted frames, and a gold button like Reserve.
              Photographs: the Food folder in the house's Drive (Oct 2025 shoot),
              chosen from dishes the deck above does not already show.
            */}
            <div className="mx-auto max-w-6xl text-center">
              <h3 className="font-serif text-[clamp(2.25rem,9vw,3rem)] leading-[1.1] text-parchment sm:text-6xl">
                {t.menuTitle}
              </h3>
              <p className="mt-4 font-serif text-lg italic text-clay sm:text-2xl">
                {t.menuLine}
              </p>
              <ul className="mt-12 grid grid-cols-2 gap-3 sm:mt-16 sm:grid-cols-3 sm:gap-8">
                {menuPreview.map((plate, i) => (
                  <li
                    key={plate.src}
                    className={`dish-media-frame relative overflow-hidden rounded-2xl sm:rounded-3xl ${
                      // On a phone the first plate runs the full width in
                      // landscape; the other two sit side by side beneath it.
                      i === 0
                        ? "col-span-2 aspect-[3/2] sm:col-span-1 sm:aspect-[4/5]"
                        : "aspect-[4/5]"
                    }`}
                  >
                    <Image
                      src={plate.src}
                      alt={plate.alt}
                      fill
                      sizes="(min-width: 1152px) 360px, (min-width: 640px) 30vw, 50vw"
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
              <Link
                href={localePath(lang, "/menu")}
                className="btn-reserve-glow mt-12 inline-flex min-h-12 items-center justify-center border border-gold/60 px-8 font-sans text-[0.75rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:bg-gold hover:text-navy-deep sm:mt-16"
              >
                {t.menuButton}
              </Link>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
