"use client";

import { useEffect, useState } from "react";
import { CONSENT_KEY, GOOGLE_TAG_ON } from "@/lib/track";

/**
 * The cookie notice (Thailand PDPA), wired to Google Consent Mode.
 *
 * Until the guest chooses, the Google tag runs with every storage type denied
 * (set in the root layout's <head>): no analytics or advertising cookies are
 * written, and Google receives only cookieless pings. "Accept" grants them for
 * this and every later visit; "Decline" keeps them denied. The choice is
 * remembered in localStorage and never asked twice.
 *
 * Shown only when a Google tag is actually configured — with no tag there are
 * no cookies to ask about. Kept to one short line on purpose: it appears after
 * first paint, and a large block of text here could be counted as the page's
 * largest contentful paint instead of the name of the house.
 */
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

  useEffect(() => {
    if (!GOOGLE_TAG_ON) return;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(CONSENT_KEY);
    } catch {
      stored = null;
    }
    // Reading storage can only happen in the browser, after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored !== "granted" && stored !== "denied") setOpen(true);
  }, []);

  if (!open) return null;

  const choose = (choice: Choice) => {
    grant(choice);
    setOpen(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie choice"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-sm border border-gold/30 bg-navy-deep/95 px-4 py-3 font-sans text-xs text-cream/85 shadow-lg backdrop-blur sm:inset-x-auto sm:right-4"
    >
      <p className="flex-1 leading-snug">Cookies help us count visits and measure our ads.</p>
      <button
        type="button"
        onClick={() => choose("denied")}
        className="shrink-0 px-2 py-1.5 tracking-[0.15em] uppercase text-cream/70 hover:text-cream"
      >
        Decline
      </button>
      <button
        type="button"
        onClick={() => choose("granted")}
        className="shrink-0 border border-gold/60 px-3 py-1.5 tracking-[0.15em] uppercase text-gold hover:bg-gold hover:text-navy-deep"
      >
        Accept
      </button>
    </div>
  );
}
