"use client";

import { useRef, type Dispatch, type KeyboardEvent, type PointerEvent } from "react";
import type { BoothAction, Sticker } from "@/lib/booth/reducer";
import type { Layout } from "@/lib/layouts";
import { MOTIFS } from "@/lib/templates/motifs";

interface StickerLayerProps {
  layout: Layout;
  stickers: ReadonlyArray<Sticker>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  dispatch: Dispatch<BoothAction>;
}

const NUDGE = 0.01;

/**
 * Stickers sit on top of the preview as images so dragging is instant; they're
 * baked into the PNG/JPG by the compositor only on export.
 */
export function StickerLayer({ layout, stickers, selectedId, onSelect, dispatch }: StickerLayerProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const unit = Math.min(layout.width, layout.height);

  function toFraction(e: PointerEvent) {
    const r = layerRef.current?.getBoundingClientRect();
    if (!r) return null;
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }

  function onPointerDown(e: PointerEvent<HTMLButtonElement>, st: Sticker) {
    const f = toFraction(e);
    if (!f) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: st.id, dx: st.x - f.x, dy: st.y - f.y };
    onSelect(st.id);
  }

  function onPointerMove(e: PointerEvent<HTMLButtonElement>) {
    if (!drag.current) return;
    const f = toFraction(e);
    if (!f) return;
    dispatch({ type: "updateSticker", id: drag.current.id, patch: { x: f.x + drag.current.dx, y: f.y + drag.current.dy } });
  }

  function onKey(e: KeyboardEvent<HTMLButtonElement>, st: Sticker) {
    const moves: Record<string, [number, number]> = { ArrowLeft: [-NUDGE, 0], ArrowRight: [NUDGE, 0], ArrowUp: [0, -NUDGE], ArrowDown: [0, NUDGE] };
    const m = moves[e.key];
    if (m) {
      e.preventDefault();
      dispatch({ type: "updateSticker", id: st.id, patch: { x: st.x + m[0], y: st.y + m[1] } });
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      dispatch({ type: "removeSticker", id: st.id });
      onSelect(null);
    }
  }

  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0">
      {stickers.map((st, i) => {
        const m = MOTIFS[st.motif];
        const widthPct = ((st.size * unit) / layout.width) * 100;
        const selected = st.id === selectedId;
        return (
          <button
            key={st.id}
            type="button"
            aria-label={`Sticker ${i + 1}: ${st.motif}. Drag or use arrow keys to move, Delete to remove.`}
            aria-pressed={selected}
            onPointerDown={(e) => onPointerDown(e, st)}
            onPointerMove={onPointerMove}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onFocus={() => onSelect(st.id)}
            onKeyDown={(e) => onKey(e, st)}
            className={`pointer-events-auto absolute cursor-grab touch-none rounded-lg active:cursor-grabbing ${selected ? "outline-2 outline-offset-2 outline-dashed outline-terracotta-deep" : ""}`}
            style={{
              left: `${st.x * 100}%`,
              top: `${st.y * 100}%`,
              width: `${widthPct}%`,
              aspectRatio: `${m.w} / ${m.h}`,
              transform: `translate(-50%, -50%) rotate(${st.rotate}deg)`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local static SVG sticker */}
            <img src={`/assets/motifs-raster/${st.motif}.webp`} alt="" draggable={false} className="h-full w-full select-none" />
          </button>
        );
      })}
    </div>
  );
}
