import { PEN } from "@/components/shelf/MascotParts";

/** 그림 지도 무늬(벽돌 · 골함석 · 유리 · 셔터 · 줄무늬 · 기와 · 벽화): 바닥 SVG 에 한 번 깔고 url(#wp-…)로 씀 */
export function Defs() {
  const faint = { stroke: PEN, strokeWidth: 1.4, opacity: 0.28, fill: "none" };
  return (
    <defs>
      <pattern id="wp-brick" width="20" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 10 H20 M0 0 V5 M10 5 V10 M0 5 H20" {...faint} />
      </pattern>
      <pattern id="wp-metal" width="9" height="9" patternUnits="userSpaceOnUse">
        <path d="M4 0 V9" {...faint} />
      </pattern>
      <pattern id="wp-glass" width="10" height="16" patternUnits="userSpaceOnUse">
        <rect width="10" height="16" fill="var(--sky)" opacity={0.55} />
        <path d="M0 15 H10" stroke="var(--porcelain)" strokeWidth={2} opacity={0.8} />
      </pattern>
      <pattern id="wp-shutter" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 5 H6" {...faint} opacity={0.4} />
      </pattern>
      <pattern id="wp-stripe" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="8" height="16" fill="var(--porcelain)" />
      </pattern>
      <pattern id="wp-mural" width="72" height="60" patternUnits="userSpaceOnUse">
        <circle cx="16" cy="18" r="12" fill="var(--butter)" />
        <circle cx="52" cy="40" r="14" fill="var(--rose)" />
        <path d="M0 50 q18 -14 36 0 t36 0" fill="none" stroke="var(--sky-deep)" strokeWidth={5} />
        <path d="M40 6 l10 14 l-18 0 z" fill="var(--mint-glass)" />
      </pattern>
      <pattern id="wp-tile" width="14" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 10 q7 -8 14 0" {...faint} />
      </pattern>
    </defs>
  );
}
