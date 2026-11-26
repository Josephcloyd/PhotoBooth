"use client";

import type { Dispatch } from "react";
import { MAX_STICKERS, STICKER_MOTIFS, type BoothAction, type Sticker } from "@/lib/booth/reducer";
import { useLang } from "@/lib/i18n/useLang";

interface StickerTrayProps {
  stickers: ReadonlyArray<Sticker>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  dispatch: Dispatch<BoothAction>;
}

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `st-${Date.now()}-${Math.random()}`);

export function StickerTray({ stickers, selectedId, onSelect, dispatch }: StickerTrayProps) {
  const { t } = useLang();
  const selected = stickers.find((s) => s.id === selectedId) ?? null;
  const full = stickers.length >= MAX_STICKERS;

  const add = (motif: (typeof STICKER_MOTIFS)[number]) => {
    const id = newId();
    dispatch({ type: "addSticker", motif, id });
    onSelect(id);
  };

  return (
    <div>
      <h4 className="mt-5 text-sm font-semibold text-plum">{t("rev.stickers")}</h4>
      <p className="mb-2 text-xs text-plum-soft">{t("rev.stickersHint")}</p>
      <div role="group" aria-label={t("rev.stickers")} className="grid grid-cols-6 gap-1.5">
        {STICKER_MOTIFS.map((m) => (
          <button
            key={m}
            type="button"
            disabled={full}
            onClick={() => add(m)}
            aria-label={`Add ${m} sticker`}
            className="flex aspect-square items-center justify-center rounded-xl border border-plum/10 bg-cream p-1.5 transition-transform hover:-translate-y-0.5 hover:border-rose disabled:opacity-40"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local static SVG */}
            <img src={`/assets/motifs-raster/${m}.webp`} alt="" className="max-h-full max-w-full" />
          </button>
        ))}
      </div>
      {selected && (
        <div role="group" aria-label="Selected sticker" className="mt-3 flex flex-wrap items-center gap-1.5 rounded-2xl bg-rose-soft/50 p-2 text-sm">
          {(
            [
              ["−", "Smaller", { size: selected.size * 0.85 }],
              ["+", "Bigger", { size: selected.size * 1.15 }],
              ["↺", "Rotate left", { rotate: selected.rotate - 10 }],
              ["↻", "Rotate right", { rotate: selected.rotate + 10 }],
            ] as const
          ).map(([icon, label, patch]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={() => dispatch({ type: "updateSticker", id: selected.id, patch })}
              className="h-9 w-9 rounded-full bg-paper font-bold text-plum shadow-sm hover:bg-cream"
            >
              {icon}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              dispatch({ type: "removeSticker", id: selected.id });
              onSelect(null);
            }}
            aria-label="Remove sticker"
            className="ml-auto rounded-full bg-paper px-3 py-2 text-xs font-bold text-terracotta-deep shadow-sm hover:bg-cream"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}
