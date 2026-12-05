"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/**
 * Fires one GA4 event when the page it sits on is viewed (view_menu on /menu).
 * The gtag queue is defined inline in <head>, so an event fired here before
 * gtag.js has loaded is held in the queue rather than lost.
 */
export default function TrackView({ event }: { event: string }) {
  useEffect(() => {
    track(event);
  }, [event]);
  return null;
}
