import type { Lang } from "@/lib/i18n";

/** Server-safe twin of localePath() in lib/i18n.tsx (which is a client module). */
export function pathFor(lang: Lang, path: string): string {
  if (lang === "en") return path;
  return path === "/" ? "/th" : `/th${path}`;
}
