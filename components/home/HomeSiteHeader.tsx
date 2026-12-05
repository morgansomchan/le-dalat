"use client";

import { useCallback, useEffect, useId, useState } from "react";
import Link from "next/link";
import { HOUSE } from "@/lib/house";
import { localePath, useLang } from "@/lib/i18n";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const NAV_SECTION_IDS = ["heritage", "dishes", "people", "night-garden"] as const;

/** Thai: first translation, awaiting a native speaker's read (lib/i18n.tsx). */
const COPY = {
  en: {
    sections: ["The history", "Signature dishes", "The staff", "Reservation"],
    openMenu: "Open menu",
    closeMenu: "Close menu",
    call: "Call",
    callLabel: `Call Le Dalat on ${HOUSE.phone}`,
    menu: "Menu",
    reserve: "Reserve",
    nav: "Site sections",
    pages: ["The full menu", "Pho at Le Dalat", "Questions", "Our story", "Visit us"],
    // The toggle names the OTHER language, in that language.
    switchTo: "ไทย",
    switchLong: "ภาษาไทย",
    line: "Message us on LINE",
    switchLabel: "อ่านเว็บไซต์นี้เป็นภาษาไทย",
    switchLang: "th",
  },
  th: {
    sections: ["ประวัติ", "อาหารซิกเนเจอร์", "ผู้คนของบ้าน", "จองโต๊ะ"],
    openMenu: "เปิดเมนู",
    closeMenu: "ปิดเมนู",
    call: "โทร",
    callLabel: `โทรหา Le Dalat ที่ ${HOUSE.phone}`,
    menu: "เมนู",
    reserve: "จองโต๊ะ",
    nav: "ส่วนต่าง ๆ ของเว็บไซต์",
    pages: ["เมนูทั้งหมด", "เฝอที่ Le Dalat", "คำถามที่พบบ่อย", "เรื่องราวของเรา", "การเดินทาง"],
    switchTo: "EN",
    switchLong: "English",
    line: "ทักแชททาง LINE",
    switchLabel: "Read this site in English",
    switchLang: "en",
  },
} as const;

const PAGE_PATHS = ["/menu", "/pho", "/faq", "/about", "/contact"] as const;

/** Clearance for the fixed site header */
const NAV_SCROLL_OFFSET = -88;
const NAV_SCROLL_DURATION = 2.1;

/** Gentle ease-in-out — unhurried handoff between sections */
function navScrollEase(t: number) {
  return t * t * (3 - 2 * t);
}

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;

  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reduced) {
    const top =
      el.getBoundingClientRect().top + window.scrollY + NAV_SCROLL_OFFSET;
    window.scrollTo({ top, behavior: "auto" });
    ScrollTrigger.update();
    return;
  }

  const lenis = window.__lenis;

  if (lenis) {
    lenis.start();
    lenis.scrollTo(el, {
      offset: NAV_SCROLL_OFFSET,
      duration: NAV_SCROLL_DURATION,
      easing: navScrollEase,
      lerp: 0.075,
      force: true,
      programmatic: true,
      onComplete: () => ScrollTrigger.update(),
    });
    return;
  }

  const top =
    el.getBoundingClientRect().top + window.scrollY + NAV_SCROLL_OFFSET;
  window.scrollTo({ top, behavior: "smooth" });
}

export default function HomeSiteHeader() {
  const lang = useLang();
  const t = COPY[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const panelId = useId();

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const navigateToSection = useCallback(
    (id: string) => {
      closeMenu();
      window.setTimeout(() => scrollToSection(id), 240);
    },
    [closeMenu],
  );

  useEffect(() => {
    // fromTo with an explicit end + revert on unmount: a bare gsap.from
    // can capture a stale 0-alpha end state when the page is left and
    // revisited, leaving the header invisible.
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-site-header]",
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 1.4, ease: "power2.out", delay: 0.35 },
      );
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const lenis = window.__lenis;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header
        data-site-header
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 pt-5 sm:px-10 sm:pt-7"
      >
        <button
          type="button"
          className="nav-menu-btn header-chip pointer-events-auto inline-flex min-h-11 min-w-11 appearance-none items-center justify-center"
          aria-label={menuOpen ? t.closeMenu : t.openMenu}
          aria-expanded={menuOpen}
          aria-controls={panelId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span
            className="nav-menu-btn__lines flex w-7 flex-col items-start gap-[6px]"
            aria-hidden
          >
            <span className="h-px w-7 bg-gold" />
            <span className="h-px w-7 bg-gold" />
            <span className="h-px w-7 bg-gold" />
          </span>
        </button>
        {/*
          Reserve and Call, both in the first screenful.
          The Presence Audit asked that a phone arriving from an ad can reserve,
          call or read the menu without scrolling: Menu is behind the hamburger
          on the left, Reserve was already here, and calling meant scrolling
          thirteen thousand pixels to the footer. On a telephone, the telephone
          is the highest-intent action there is.

          The number is written once, in lib/house.ts.
        */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language toggle. In the header from tablet width up; on a phone
              the four chips already fill the bar, so it opens the drawer. */}
          <Link
            href={localePath(t.switchLang, "/")}
            hrefLang={t.switchLang}
            lang={t.switchLang}
            aria-label={t.switchLabel}
            className="header-chip pointer-events-auto hidden min-h-11 min-w-11 items-center justify-center border border-gold/25 px-3 font-sans text-[0.75rem] tracking-[0.15em] text-cream/80 transition-colors duration-500 hover:border-gold hover:text-parchment sm:inline-flex"
          >
            {t.switchTo}
          </Link>
          <a
            href={`tel:${HOUSE.phoneHref}`}
            className="header-chip pointer-events-auto inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border border-gold/40 px-3 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment sm:px-5"
            aria-label={t.callLabel}
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
            </svg>
            <span className="hidden sm:inline">{t.call}</span>
          </a>
          {/*
            Menu beside Reserve: guests looking for the menu look here first,
            not behind the hamburger (Morgan, Dec 2026). Same chip as Call.
          */}
          <Link
            href={localePath(lang, "/menu")}
            className="header-chip pointer-events-auto inline-flex min-h-11 items-center justify-center border border-gold/40 px-3 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment sm:px-5"
          >
            {t.menu}
          </Link>
          <Link
            href="/reservation"
            className="btn-reserve-glow header-chip pointer-events-auto inline-flex min-h-11 items-center border border-gold/40 px-5 font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-gold transition-colors duration-500 hover:border-gold hover:text-parchment"
          >
            {t.reserve}
          </Link>
        </div>
      </header>

      <div
        className={`site-nav-backdrop fixed inset-0 z-[55] bg-navy-deep/75 backdrop-blur-[6px] transition-opacity duration-500 ${
          menuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!menuOpen}
        onClick={closeMenu}
      />

      <nav
        id={panelId}
        aria-label={t.nav}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        className={`site-nav-panel fixed inset-y-0 left-0 z-[60] flex w-[min(100%,17.5rem)] max-w-[17.5rem] flex-col border-r border-cream/10 bg-[color-mix(in_srgb,var(--color-navy-deep)_92%,transparent)] px-6 pb-10 pt-24 shadow-[24px_0_80px_-20px_rgba(0,0,0,0.65)] backdrop-blur-md transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-7 sm:pt-28 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          tabIndex={menuOpen ? 0 : -1}
          className="site-nav-link site-nav-link--brand text-left"
          onClick={() => navigateToSection("arrival")}
        >
          <span className="font-sans text-[0.625rem] tracking-[0.35em] uppercase text-cream/50 transition-colors duration-500 hover:text-cream/80">
            Le Dalat
          </span>
        </button>
        <ul className="mt-10 flex flex-col gap-1">
          {NAV_SECTION_IDS.map((id, i) => (
            <li key={id}>
              <button
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                className="site-nav-link group w-full py-3.5 text-left"
                onClick={() => navigateToSection(id)}
              >
                <span className="site-nav-link__label">{t.sections[i]}</span>
              </button>
            </li>
          ))}
        </ul>
        <Link
          href={localePath(t.switchLang, "/")}
          hrefLang={t.switchLang}
          lang={t.switchLang}
          tabIndex={menuOpen ? 0 : -1}
          onClick={closeMenu}
          className="mt-8 inline-flex min-h-11 items-center gap-3 self-start border border-gold/30 px-4 font-sans text-[0.75rem] tracking-[0.12em] text-cream/85 transition-colors duration-500 hover:border-gold hover:text-parchment"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 text-gold/80" fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
          </svg>
          <span>{t.switchLong}</span>
        </Link>
        {/* LINE is how many Bangkok guests reach a restaurant; the click is
            reported as click_line by components/GoogleAnalytics.tsx. */}
        <a
          href={HOUSE.social.line}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={menuOpen ? 0 : -1}
          className="mt-3 inline-flex min-h-11 items-center gap-3 self-start border border-[#06C755]/50 px-4 font-sans text-[0.75rem] tracking-[0.12em] text-cream/85 transition-colors duration-500 hover:border-[#06C755] hover:text-parchment"
        >
          <span aria-hidden className="inline-flex h-4 min-w-4 items-center justify-center rounded-[3px] bg-[#06C755] px-0.5 font-sans text-[0.5rem] font-medium tracking-normal text-white">
            LINE
          </span>
          <span>{t.line}</span>
        </a>
        <div className="mt-10 border-t border-cream/10 pt-6">
          {/*
            Real links, not just scroll targets: /menu, /about and /contact are
            separate pages, and an internal link is how a crawler finds them.
          */}
          <div className="flex flex-col items-start gap-1">
            {PAGE_PATHS.map((path, i) => ({
              href: localePath(lang, path),
              label: t.pages[i],
            })).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                tabIndex={menuOpen ? 0 : -1}
                className="site-nav-link inline-flex min-h-11 items-center font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-cream/75 transition-colors duration-500 hover:text-parchment"
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
}
