/**
 * One way to send a Google event, to GA4 and to Google Ads.
 *
 * Safe to call before the tag has loaded, when no id is set, and during server
 * rendering: in each case it does nothing rather than throw. A missing
 * analytics tag must never be able to break a booking.
 *
 * The ids are NEXT_PUBLIC_* values, inlined at build time. Set them in Vercel
 * and redeploy; saving them alone changes nothing.
 *
 *   NEXT_PUBLIC_GA_MEASUREMENT_ID   GA4, "G-XXXXXXXXXX"
 *   NEXT_PUBLIC_GOOGLE_ADS_ID       Google Ads tag, "AW-XXXXXXXXXX"
 *   NEXT_PUBLIC_ADS_LABEL_BOOKING   conversion label for "Booking" (primary)
 *   NEXT_PUBLIC_ADS_LABEL_CALL      conversion label for "Call click"
 *   NEXT_PUBLIC_ADS_LABEL_LINE      conversion label for "LINE click"
 *
 * A label is the part after the slash in the conversion's send_to value
 * (AW-123456789/AbCdEfGhIjK → AbCdEfGhIjK).
 */
type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
export const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "";

/** Google Ads conversion labels, one per conversion action. */
export const ADS_LABELS = {
  booking: process.env.NEXT_PUBLIC_ADS_LABEL_BOOKING || "",
  call: process.env.NEXT_PUBLIC_ADS_LABEL_CALL || "",
  line: process.env.NEXT_PUBLIC_ADS_LABEL_LINE || "",
} as const;

/** True when any Google tag is configured, and so a consent notice is owed. */
export const GOOGLE_TAG_ON = Boolean(GA_ID || ADS_ID);

export function track(event: string, params: GtagParams = {}): void {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, params);
  } catch {
    // Analytics is never allowed to interrupt the guest.
  }
}

/** Reports a Google Ads conversion, if the Ads tag and that label are set. */
export function trackConversion(
  kind: keyof typeof ADS_LABELS,
  params: GtagParams = {},
): void {
  const label = ADS_LABELS[kind];
  if (!ADS_ID || !label) return;
  track("conversion", { send_to: `${ADS_ID}/${label}`, ...params });
}

/** The key under which the guest's cookie choice is remembered. */
export const CONSENT_KEY = "ld_consent";

/**
 * The inline script that must run before anything else touches gtag: it
 * defines the queue, sets Consent Mode defaults, and configures both ids.
 *
 * Defaults (notice with opt-out, chosen Dec 2026): visit counting
 * (analytics_storage) is on unless the guest has declined; advertising
 * storage (ad_storage, ad_user_data, ad_personalization) stays off until
 * they accept. A stored choice in ld_consent always wins. It runs in <head>, so
 * window.gtag exists before any React effect can call track() — a view_menu
 * fired on mount is queued, not lost. gtag.js itself loads later, without
 * holding up the page.
 *
 * A guest's manage link carries their private booking token in the path
 * (/reservation/<token>); the page location sent to Google is redacted, as
 * Vercel Analytics already does.
 */
export function googleTagInitScript(): string {
  const configs = [GA_ID, ADS_ID]
    .filter(Boolean)
    .map((id) => `gtag('config',${JSON.stringify(id)},{page_location:loc});`)
    .join("");
  return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
var s=null;try{s=localStorage.getItem(${JSON.stringify(CONSENT_KEY)});}catch(e){}
var ad=s==='granted'?'granted':'denied',an=s==='denied'?'denied':'granted';
gtag('consent','default',{ad_storage:ad,analytics_storage:an,ad_user_data:ad,ad_personalization:ad,wait_for_update:500});
gtag('set','ads_data_redaction',ad==='denied');
var loc=location.href.replace(/\\/reservation\\/[^/?#]+/,'/reservation/[token]');
gtag('js',new Date());${configs}`;
}
