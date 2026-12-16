"use client";

import { useEffect, useState } from "react";
import { CONSENT_KEY, GOOGLE_TAG_ON } from "@/lib/track";

/**
 * The cookie notice (Thailand PDPA), wired to Google Consent Mode.
 *
 * Notice with opt-out. Until the guest chooses, visit counting
 * (analytics_storage) is on and every advertising storage type is denied
 * (defaults set in the root layout's <head>). "Accept" also grants the ad
 * types, for this and every later visit; "Decline" turns all four off,
 * analytics included. The choice is remembered in localStorage and never
 * asked twice.
 *
 * WORDING NEEDS THE CLIENT'S OK (PDPA) before this ships. Thai is a draft
 * for review. There are no Japanese pages yet; add a line here when there are.
 *
 * Shown only when a Google tag is actually configured. Kept to one short
 * line on purpose: it appears after first paint, and a large block of text
 * here could be counted as the page's largest contentful paint instead of
 * the name of the house.
 */
const COPY = {
  en: {
    line: "We count visits to improve the site. Accept to also measure our ads.",
    decline: "Decline",
    accept: "Accept",
  },
  // DRAFT, needs a Thai speaker's review.
  th: {
    line: "เรานับจำนวนผู้เข้าชมเพื่อปรับปรุงเว็บไซต์ กดยอมรับเพื่อให้เราวัดผลโฆษณาได้ด้วย",
    decline: "ปฏิเสธ",
    accept: "ยอมรับ",
  },
} as const;

type Choice = "granted" | "denied";

function grant(choice: Choice) {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Storage blocked: the choice holds for this page only.
  }
  try {
    window.gtag?.("consent", "update", {
      ad_storage: choice,
      analytics_storage: choice,
      ad_user_data: choice,
      ad_personalization: choice,
    });
    window.gtag?.("set", "ads_data_redaction", choice === "denied");
  } catch {
    // Analytics is never allowed to interrupt the guest.
  }
}

export default function ConsentNotice() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<keyof typeof COPY>("en");

  useEffect(() => {
    if (!GOOGLE_TAG_ON) return;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(CONSENT_KEY);
    } catch {
      stored = null;
    }
    // Reading storage can only happen in the browser, after hydration.
    if (stored !== "granted" && stored !== "denied") {
      // The notice sits in the root layout, outside the /th language
      // provider, so the path decides the language.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (location.pathname === "/th" || location.pathname.startsWith("/th/")) setLang("th");
      setOpen(true);
    }
  }, []);

  if (!open) return null;
  const copy = COPY[lang];

  const choose = (choice: Choice) => {
    grant(choice);
    setOpen(false);
  };

  return (
    <div
      role="region"
      aria-label={lang === "th" ? "การเลือกคุกกี้" : "Cookie choice"}
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-sm border border-gold/30 bg-navy-deep/95 px-4 py-3 font-sans text-xs text-cream/85 shadow-lg backdrop-blur sm:inset-x-auto sm:right-4"
    >
      <p className="flex-1 leading-snug">{copy.line}</p>
      <button
        type="button"
        onClick={() => choose("denied")}
        className="shrink-0 px-2 py-1.5 tracking-[0.15em] uppercase text-cream/70 hover:text-cream"
      >
        {copy.decline}
      </button>
      <button
        type="button"
        onClick={() => choose("granted")}
        className="shrink-0 border border-gold/60 px-3 py-1.5 tracking-[0.15em] uppercase text-gold hover:bg-gold hover:text-navy-deep"
      >
        {copy.accept}
      </button>
    </div>
  );
}
