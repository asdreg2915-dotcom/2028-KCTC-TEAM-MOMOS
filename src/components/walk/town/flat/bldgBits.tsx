import { pen } from "./RpgGround";

/** 동네 건물 조각(CityBldg 공용): 창 · 문 · 덤불 · 그림자 · 화분 */
export const thin = pen(1.2);
export const bold = pen(2);

/** 창: 흰 창틀 · 하늘 유리 · 십자 창살 · 반사 한 줄 · 아래 창턱(flower = 꽃 화분) */
export function Win({ x, y, w, h, flower }: { x: number; y: number; w: number; h: number; flower?: string }) {
  return (
    <g>
      <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx={4} fill="var(--porcelain)" {...thin} />
      <rect x={x} y={y} width={w} height={h} rx={2} fill="var(--sky)" />
      <path d={`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`} stroke="var(--porcelain)" strokeWidth={2.4} />
      <path d={`M${x + 3} ${y + h * 0.4}l${w * 0.3} -${h * 0.3}`} stroke="var(--porcelain)" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
      {flower ? (
        <g>
          <rect x={x - 4} y={y + h + 3} width={w + 8} height={7} rx={2} fill="var(--roast-medium)" {...thin} />
          <path d={Array.from({ length: Math.max(2, Math.round(w / 8)) }, (_, i) => `M${x + 2 + (i * w) / Math.max(1, Math.round(w / 8) - 1)} ${y + h + 2}h.1`).join("")} stroke={flower} strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : (
        <rect x={x - 5} y={y + h + 3} width={w + 10} height={4} rx={2} fill="var(--porcelain)" {...thin} />
      )}
    </g>
  );
}

/** 나무 문(위가 둥근) + 손잡이 + 문 위 작은 등 + 문턱 돌 */
export function Door({ cx, base, w = 26, h = 34, color = "var(--roast-medium)" }: { cx: number; base: number; w?: number; h?: number; color?: string }) {
  return (
    <g>
      <rect x={cx - w / 2 - 6} y={base - 4} width={w + 12} height={6} rx={2} fill="var(--stone)" {...thin} />
      <path d={`M${cx - w / 2} ${base - 4}V${base - h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${base - 4}Z`} fill={color} {...thin} />
      <path d={`M${cx} ${base - h + 6}V${base - 6}`} stroke="var(--pen)" strokeWidth={1.2} opacity={0.3} />
      <circle cx={cx + w / 2 - 6} cy={base - h / 2 + 2} r={2.2} fill="var(--butter)" />
      <circle cx={cx + w / 2 + 8} cy={base - h + 4} r={4} fill="var(--butter)" {...thin} />
    </g>
  );
}

/** 벽 밑 둥근 덤불 */
export const Bush = ({ x, y, r = 14 }: { x: number; y: number; r?: number }) => (
  <g>
    <path d={`M${x - r * 1.4} ${y}a${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.5} -${r * 1.2}a${r} ${r} 0 0 1 ${r * 1.8} -${r * 0.3}a${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.5} ${r * 1.5}Z`} fill="var(--lawn-deep)" {...thin} />
    <circle cx={x - r * 0.3} cy={y - r * 0.9} r={r * 0.28} fill="var(--lawn)" opacity={0.8} />
  </g>
);


/** 땅에 비친 그림자(오른쪽 아래로 비스듬히) */
export const Shade = ({ x, w, base, h }: { x: number; w: number; base: number; h: number }) => (
  <path d={`M${x + 6} ${base}H${x + w}l${Math.min(40, h * 0.35)} ${-Math.min(40, h * 0.35) * 0.25}V${base - 14}H${x + w}`} fill="var(--pen)" opacity={0.14} transform={`translate(0 6)`} />
);

/** 벽 오른쪽 그늘 + 아래 기초 띠 */
export const WallShade = ({ x, top, w, h }: { x: number; top: number; w: number; h: number }) => (
  <g>
    <rect x={x + w - Math.max(8, w * 0.1)} y={top} width={Math.max(8, w * 0.1)} height={h} fill="var(--pen)" opacity={0.08} />
    <rect x={x} y={top + h - 8} width={w} height={8} fill="var(--pen)" opacity={0.1} />
  </g>
);
