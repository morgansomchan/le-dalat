"use client";

import { createContext, useContext } from "react";

/**
 * The site speaks English at / and Thai under /th.
 *
 * One component tree serves both: each component keeps its own words in an
 * { en, th } pair and reads the page's language from this context. The Thai
 * pages wrap their tree in <LangProvider lang="th">; everything else is
 * English by default, so an English page needs no provider at all.
 *
 * ALL Thai copy is a first translation by Claude (Dec 2026) and must be read
 * by a native speaker before it is treated as final, exactly like the story
 * content that is still PLACEHOLDER in English.
 */
export type Lang = "en" | "th";

const LangContext = createContext<Lang>("en");

export function LangProvider({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext);
}

/** The same page in the given language: "/menu" → "/th/menu", "/" → "/th". */
export function localePath(lang: Lang, path: string): string {
  if (lang === "en") return path;
  return path === "/" ? "/th" : `/th${path}`;
}

/** Strips a leading /th, giving the English twin of any path. */
export function englishPath(path: string): string {
  if (path === "/th") return "/";
  return path.startsWith("/th/") ? path.slice(3) : path;
}
