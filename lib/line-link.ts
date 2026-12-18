"use client";

import { readAttribution } from "@/lib/attribution";

/**
 * The LINE button opens a chat that already says where the guest came from.
 *
 * Every LINE link on the site points at the house's LINE page
 * (HOUSE.social.line, page.line.me/ysn7495x). When a guest taps one, we swap
 * it, at the moment of the tap, for LINE's "send a message to this account"
 * link with a short message already typed in:
 *
 *   [ad]  Hi Le Dalat, I'd like to book a table.   (came from a Google Ads click)
 *   [web] Hi Le Dalat, I'd like to book a table.   (any other visit)
 *
 * The guest still presses Send themselves and can edit the text, so the tag is
 * a strong hint, not proof. Staff copy the tag into the host stand as the
 * booking's source (channel LINE, heard via from the tag).
 *
 * Why at tap time and not in the markup: the source is only known in the
 * browser (lib/attribution.ts, kept 30 days in localStorage), and the static
 * page.line.me link stays in the HTML, schema and llms.txt for crawlers.
 */

/** The account's basic ID (the "@…" handle behind page.line.me/ysn7495x). */
const LINE_BASIC_ID = "@ysn7495x";

const GREETING = {
  en: "Hi Le Dalat, I'd like to book a table.",
  // TH draft, for human review.
  th: "สวัสดีค่ะ/ครับ อยากจองโต๊ะที่ Le Dalat",
} as const;

/** "[ad]" for a Google Ads visit, "[web]" for everything else. */
export function lineSourceTag(): "[ad]" | "[web]" {
  const a = readAttribution();
  return a?.source === "google-ads" ? "[ad]" : "[web]";
}

/** LINE's prefilled-message link for the house account. */
export function taggedLineUrl(lang: "en" | "th" = "en"): string {
  const text = `${lineSourceTag()} ${GREETING[lang]}`;
  return `https://line.me/R/oaMessage/${encodeURIComponent(LINE_BASIC_ID)}/?${encodeURIComponent(text)}`;
}

/**
 * Phones and tablets only. LINE's prefilled-message link needs the LINE app;
 * on a desktop browser it lands on LINE's generic homepage (checked Dec 18),
 * while page.line.me shows the house's own page with a QR code. So desktop
 * keeps the plain link (iPadOS reports a Mac user agent, hence the touch test).
 */
function isPhoneOrTablet(): boolean {
  const ua = navigator.userAgent;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

/** True for a link to the house's LINE page (not any line.me link). */
export function isHouseLineLink(href: string): boolean {
  try {
    const url = new URL(href, location.origin);
    return url.hostname === "page.line.me" && url.pathname.replace(/\/+$/, "") === "/ysn7495x";
  } catch {
    return false;
  }
}

/**
 * One delegated listener, in the capture phase, so it runs before the browser
 * follows the link and before any other click handler. It rewrites the
 * anchor's href in place; the tap then opens the tagged chat.
 */
export function installLineTagging(): () => void {
  const onClick = (e: MouseEvent) => {
    const anchor = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href || !isHouseLineLink(href) || !isPhoneOrTablet()) return;
    const lang = location.pathname === "/th" || location.pathname.startsWith("/th/") ? "th" : "en";
    anchor.setAttribute("href", taggedLineUrl(lang));
    // Put the plain link back afterwards, so a later visit's tag is fresh.
    setTimeout(() => anchor.setAttribute("href", href), 1000);
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}
