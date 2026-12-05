/**
 * One way to send a Google Analytics event.
 *
 * Safe to call before the tag has loaded, when no measurement id is set, and
 * during server rendering: in each case it does nothing rather than throw. A
 * missing analytics tag must never be able to break a booking.
 */
type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (
      command: "event" | "config" | "js",
      target: string | Date,
      params?: GtagParams,
    ) => void;
    dataLayer?: unknown[];
  }
}

export function track(event: string, params: GtagParams = {}): void {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, params);
  } catch {
    // Analytics is never allowed to interrupt the guest.
  }
}
