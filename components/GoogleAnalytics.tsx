"use client";

import Script from "next/script";
import { useEffect } from "react";
import { ADS_ID, GA_ID, GOOGLE_TAG_ON, track, trackConversion } from "@/lib/track";

/**
 * The Google tag (GA4 and Google Ads), plus the outbound events the audit
 * asked for.
 *
 * The ids come from NEXT_PUBLIC_GA_MEASUREMENT_ID and NEXT_PUBLIC_GOOGLE_ADS_ID
 * (see lib/track.ts). With neither set this renders nothing at all — no
 * script, no listener — so the site is never waiting on an analytics request
 * that cannot succeed. The consent defaults and the config calls run earlier,
 * inline in the root layout's <head>; this only loads gtag.js, once, after the
 * page is interactive.
 *
 * Clicks are caught by ONE delegated listener on the document rather than by
 * an onClick on every link. The homepage's contact details, the header and
 * the footer all render the same few kinds of link, and a listener that reads
 * the href keeps counting them correctly when a link moves or a new one is
 * added — which is the normal fate of a restaurant's LINE or booking link.
 *
 * click_call and click_line are also Google Ads conversions ("Call click",
 * "LINE click", both secondary) when their labels are set.
 *
 * reservation_submit is NOT fired here: a form submission is not a booking
 * until the engine has actually written it, so ReserveFlow fires it on success.
 */

/** Booking services the house links to. Matched against the link's hostname. */
const BOOKING_HOSTS = ["chope.co", "bookenda.com", "opentable", "resdiary"];

function classify(href: string): { event: string; params?: Record<string, string> } | null {
  if (href.startsWith("tel:")) return { event: "click_call" };

  let url: URL;
  try {
    url = new URL(href, window.location.origin);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();

  if (host.endsWith("line.me")) return { event: "click_line" };
  if (host.endsWith("google.com") && url.pathname.includes("/maps")) {
    return { event: "click_directions" };
  }
  if (host.endsWith("goo.gl") || host.endsWith("maps.app.goo.gl")) {
    return { event: "click_directions" };
  }
  if (BOOKING_HOSTS.some((b) => host.includes(b))) {
    return { event: "click_booking", params: { booking_provider: host } };
  }
  return null;
}

export default function GoogleAnalytics() {
  useEffect(() => {
    if (!GOOGLE_TAG_ON) return;

    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as Element | null)?.closest?.("a[href]");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      const hit = classify(href);
      if (!hit) return;
      track(hit.event, { link_url: href, ...hit.params });
      if (hit.event === "click_call") trackConversion("call");
      if (hit.event === "click_line") trackConversion("line");
    };

    // Capture phase: the event is recorded even if a handler stops propagation.
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  if (!GOOGLE_TAG_ON) return null;

  return (
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID || ADS_ID}`}
      strategy="afterInteractive"
    />
  );
}
