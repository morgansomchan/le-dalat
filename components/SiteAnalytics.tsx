"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/**
 * Counts visits and page views with Vercel Web Analytics.
 *
 * A guest's manage link carries their private booking token in the path
 * (/reservation/<token>). That token must never leave the house, so every
 * such page is counted under one name, and query strings and fragments are
 * dropped before anything is sent.
 */
function redact(event: BeforeSendEvent): BeforeSendEvent {
  const url = new URL(event.url);
  url.search = "";
  url.hash = "";
  url.pathname = url.pathname.replace(
    /^\/reservation\/[^/]+/,
    "/reservation/[token]",
  );
  return { ...event, url: url.toString() };
}

export default function SiteAnalytics() {
  return <Analytics beforeSend={redact} />;
}
