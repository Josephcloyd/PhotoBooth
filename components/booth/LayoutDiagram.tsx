import type { Layout } from "@/lib/layouts";

interface LayoutDiagramProps {
  layout: Layout;
  className?: string;
  /** Height in CSS px; width follows the layout's aspect ratio. */
  height?: number;
}

/** Schematic of a layout drawn straight from its JSON slot data. */
export function LayoutDiagram({ layout, className = "", height = 120 }: LayoutDiagramProps) {
  const width = (height * layout.width) / layout.height;
  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      width={width}
      height={height}
      className={className}
      aria-hidden="true"
    >
      <rect width={layout.width} height={layout.height} rx={layout.width * 0.04} fill="#FFFCF7" stroke="#3B2340" strokeOpacity="0.25" strokeWidth="12" />
      <rect x={layout.width * 0.2} y={layout.header.h * 0.35} width={layout.width * 0.6} height={layout.header.h * 0.25} rx="20" fill="#E8A0A8" opacity="0.55" />
      {layout.slots.map((s, i) => (
        <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={Math.min(s.w, s.h) * 0.06} fill={["#C8553D", "#9DB59A", "#C9A24B", "#E8A0A8", "#9CC3D5", "#B9A3D0"][i % 6]} opacity="0.55" />
      ))}
      <rect x={layout.width * 0.25} y={layout.footer.y + layout.footer.h * 0.4} width={layout.width * 0.5} height={layout.footer.h * 0.14} rx="16" fill="#3B2340" opacity="0.25" />
    </svg>
  );
}
