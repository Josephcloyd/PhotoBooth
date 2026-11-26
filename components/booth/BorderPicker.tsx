"use client";

import type { Dispatch } from "react";
import type { BoothAction } from "@/lib/booth/reducer";
import { useLang } from "@/lib/i18n/useLang";
import { BORDER_COLORS } from "@/lib/templates/borders";

interface BorderPickerProps {
  value: string | null;
  dispatch: Dispatch<BoothAction>;
}

/** Swatches for the strip's border colour, plus "template default". */
export function BorderPicker({ value, dispatch }: BorderPickerProps) {
  const { t } = useLang();
  return (
    <div>
      <h4 id="border-heading" className="mb-2 mt-5 text-sm font-semibold text-plum">
        {t("rev.border")}
      </h4>
      <div role="radiogroup" aria-labelledby="border-heading" className="flex flex-wrap gap-2">
        <button
          type="button"
          role="radio"
          aria-checked={value === null}
          onClick={() => dispatch({ type: "setBorderColor", color: null })}
          className={`h-9 rounded-full border-2 px-3 text-xs font-bold transition-colors ${
            value === null ? "border-plum bg-plum text-cream" : "border-plum/15 bg-paper text-plum hover:border-plum/40"
          }`}
        >
          {t("rev.borderDefault")}
        </button>
        {BORDER_COLORS.map((c) => {
          const on = value === c.hex;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={c.name}
              title={c.name}
              onClick={() => dispatch({ type: "setBorderColor", color: c.hex })}
              className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-110 ${on ? "border-plum ring-2 ring-plum/30 ring-offset-2 ring-offset-paper" : "border-white shadow"}`}
              style={{ background: c.hex }}
            />
          );
        })}
      </div>
    </div>
  );
}
