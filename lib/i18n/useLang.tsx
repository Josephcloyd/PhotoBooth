"use client";

import { createContext, useCallback, useContext, useSyncExternalStore, type ReactNode } from "react";
import { isLang, translate, type BoothKey, type Lang } from "./booth";

const STORAGE_KEY = "fiesta-booth-lang";
const listeners = new Set<() => void>();

function readLang(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return isLang(v) ? v : "en";
  } catch {
    return "en";
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: BoothKey, vars?: Record<string, string | number>) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

/** Remembers the guest's language choice on this device (localStorage, per-viewer only). */
export function LangProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, readLang, () => "en" as Lang);
  const setLang = useCallback((l: Lang) => {
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // private mode: choice lasts for this page only
    }
    listeners.forEach((cb) => cb());
  }, []);
  const t = useCallback((key: BoothKey, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang]);
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (ctx) return ctx;
  // Outside a provider (e.g. isolated renders): English, no switching.
  return { lang: "en", setLang: () => undefined, t: (k, v) => translate("en", k, v) };
}
