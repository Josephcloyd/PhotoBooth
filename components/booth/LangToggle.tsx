"use client";

import { LANGS, LANG_LABEL } from "@/lib/i18n/booth";
import { useLang } from "@/lib/i18n/useLang";

export function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div role="group" aria-label="Language" className={`inline-flex rounded-full border border-plum/15 bg-paper p-1 text-xs font-bold ${className}`}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={`rounded-full px-3 py-1.5 transition-colors ${lang === l ? "bg-plum text-cream" : "text-plum hover:bg-rose-soft/60"}`}
        >
          {LANG_LABEL[l]}
        </button>
      ))}
    </div>
  );
}
