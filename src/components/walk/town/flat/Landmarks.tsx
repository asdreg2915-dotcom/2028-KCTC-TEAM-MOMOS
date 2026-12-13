import { memo } from "react";
import { bbox, type TownBldg } from "@/lib/walk/town";

/** 화면 기준 외곽선(확대해도 같은 굵기): 일반 건물은 가늘게, 모모스만 조금 또렷하게 */
const ink = (w: number) => ({ stroke: "var(--pen)", strokeWidth: w, strokeLinejoin: "round" as const, vectorEffect: "non-scaling-stroke" as const });
const thin = ink(1);
const bold = ink(1.6);

/**
 * 영도 2D 랜드마크 건물(정면에서 본 납작한 그림, 단색 면 + 선명한 외곽선). 발자국 상자의 남쪽 끝(by1)이 땅에 닿는 선.
 * far = 멀리 볼 때(창 · 장식 없이 실루엣만, 이름은 이름표가 맡음)
 */
export default memo(function Landmark({ b, far }: { b: TownBldg; far: boolean }) {
  const [x0, , x1, base] = bbox(b.p);
  const w = x1 - x0;
  if (b.id === "momos") return <Momos x={x0} w={w} base={base} far={far} />;
  if (b.id === "lotte") return <Block x={x0} w={w} base={base} h={150} wall="var(--stone)" roof="var(--metal-hi)" rows={far ? 0 : 4} band="var(--metal)" />;
  if (b.id === "police") return <Block x={x0} w={w} base={base} h={78} wall="var(--porcelain)" roof="var(--sky-deep)" rows={far ? 0 : 2} band="var(--navy)" door />;
  if (b.id === "homeplus") return <Block x={x0} w={w} base={base} h={74} wall="var(--porcelain)" roof="var(--metal-hi)" rows={0} band="var(--clay)" door glass={!far} />;
  return <Block x={x0} w={w} base={base} h={60} wall="var(--stone)" roof="var(--metal-hi)" rows={0} band="var(--metal)" />;
});

/**
 * 모모스 영도 로스터리(사용자가 고른 실제 외관 특징): 낮고 긴 회색 창고 · 파란 지붕 · 곡면 벽 뒤 어두운 입구.
 * 지붕은 몸통보다 양옆으로 살짝 튀어나온 큰 모자 챙처럼(평평한 판, 둥근 지붕 아님), 얼굴 없음.
 * 폭 : 벽 높이 ≈ 3 : 1(예전 긴 창고보다 폭을 약 20% 줄인 비율)
 */
function Momos({ x, w, base, far }: { x: number; w: number; base: number; far: boolean }) {
  const h = Math.round(w / 3);
  const top = base - h;
  const brim = Math.round(w * 0.07);
  const roofH = Math.round(h * 0.26);
  // 곡면 벽: 오른쪽 1/3 앞에 둥글게 휘어 나온 벽, 그 뒤(왼쪽)에 어두운 입구
  const cx = x + w * 0.62;
  const cw = w * 0.24;
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill="var(--metal-hi)" {...bold} />
      {!far && (
        <path d={Array.from({ length: Math.floor(w / 22) }, (_, i) => `M${x + 11 + i * 22} ${top + roofH}V${base - 4}`).join("")} stroke="var(--metal)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      )}
      <rect x={cx - cw * 0.55} y={base - h * 0.62} width={cw * 0.7} height={h * 0.62} fill="var(--charcoal)" {...thin} />
      <path d={`M${cx} ${base}V${top + roofH}Q${cx + cw} ${top + roofH} ${cx + cw} ${base - h * 0.35}V${base}Z`} fill="var(--porcelain)" {...bold} />
      <rect x={x - brim} y={top - roofH * 0.35} width={w + brim * 2} height={roofH} rx={roofH * 0.35} fill="var(--sky-deep)" {...bold} />
      {!far && <rect x={x + w * 0.1} y={top + roofH + h * 0.12} width={w * 0.26} height={h * 0.22} rx={4} fill="var(--alt)" {...thin} />}
    </g>
  );
}

/** 일반 랜드마크: 네모난 몸통 + 얇은 지붕 띠 + (가까이 볼 때만) 창 줄 · 입구 */
function Block({ x, w, base, h, wall, roof, band, rows, door, glass }: { x: number; w: number; base: number; h: number; wall: string; roof: string; band: string; rows: number; door?: boolean; glass?: boolean }) {
  const top = base - h;
  const win = [];
  for (let r = 0; r < rows; r++) {
    const y = top + 20 + r * ((h - 40) / Math.max(1, rows));
    win.push(<rect key={r} x={x + 12} y={y} width={w - 24} height={Math.min(14, (h - 40) / rows - 8)} rx={3} fill="var(--sky)" {...thin} />);
  }
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={wall} {...thin} />
      <rect x={x - 4} y={top - 10} width={w + 8} height={14} rx={4} fill={roof} {...thin} />
      <rect x={x} y={top + 4} width={w} height={6} fill={band} />
      {win}
      {glass && <rect x={x + w * 0.3} y={base - h * 0.45} width={w * 0.4} height={h * 0.45} fill="var(--sky)" {...thin} />}
      {door && !glass && <rect x={x + w / 2 - 12} y={base - 30} width={24} height={30} fill="var(--charcoal)" {...thin} />}
    </g>
  );
}

/** 그림 꼭대기까지 높이(이름표를 지붕 위에 띄우는 자리) */
export function artHeight(b: TownBldg) {
  const [x0, , x1] = bbox(b.p);
  if (b.id === "momos") return Math.round((x1 - x0) / 3 + ((x1 - x0) / 3) * 0.1);
  return { lotte: 160, police: 88, homeplus: 84 }[b.id ?? ""] ?? 70;
}
