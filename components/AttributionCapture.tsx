"use client";

import { useEffect } from "react";
import { captureAttribution } from "@/lib/attribution";
import { installLineTagging } from "@/lib/line-link";

/**
 * Records the visit's source on the first page the guest lands on, and tags
 * the LINE button so the chat opens with "[ad]" or "[web]" (lib/line-link.ts).
 */
export default function AttributionCapture() {
  useEffect(() => {
    captureAttribution();
    return installLineTagging();
  }, []);
  return null;
}
