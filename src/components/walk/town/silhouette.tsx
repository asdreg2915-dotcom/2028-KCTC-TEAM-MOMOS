import type { TownBldg } from "@/lib/walk/town";
import { type Box, pen } from "./frontParts";

/**
 * 같은 그림이 줄지어 반복돼 보이지 않게, 색보다 '실루엣'을 바꾸는 모양 번호(TownBldg.v, 지도 만들 때 정해 둠 → 이동 · 새로고침에도 같음).
 * 높이: 보통 · 낮고 넓적 · 좁고 높은 · 조금 낮은 / 지붕: 평지붕 · 박공 · 둥근 지붕 · 계단 난간 / 가게 앞: 줄무늬 차양 · 큰 쇼윈도 · 둥근 차양
 */
export const HEIGHT = [1, 0.72, 1.3, 0.88];
export type Roof = "flat" | "gable" | "arch" | "step";
const ROOFS: Roof[] = ["flat", "gable", "arch", "step"];
/** 지붕 모양을 바꿔도 되는 종류(주택 · 공장 · 창고 · 교회 · 절 · 아파트는 이미 고유한 지붕이 있음) */
const FREE_ROOF = new Set(["shop", "villa", "box", "civic", "tower", "shed"]);

export const shapeOf = (b: TownBldg) => {
  const v = b.v ?? 0;
  return { v, hk: b.k === "momos" ? 1 : HEIGHT[v], roof: FREE_ROOF.has(b.k) ? ROOFS[v] : ("flat" as Roof) };
};

/** 정면 위 지붕 실루엣(평지붕이면 아무것도 안 그림 — 위에서 본 지붕 판이 대신함) */
export function RoofLine({ f, roof, color }: { f: Box; roof: Roof; color: string }) {
  const { x, y, w } = f;
  if (roof === "gable") {
    const h = Math.min(26, w * 0.3);
    return <path d={`M${x - 4} ${y + 2}L${x + w / 2} ${y - h}L${x + w + 4} ${y + 2}Z`} fill={color} {...pen} />;
  }
  if (roof === "arch") {
    const h = Math.min(24, w * 0.28);
    return <path d={`M${x - 2} ${y + 2}Q${x + w / 2} ${y - h * 2} ${x + w + 2} ${y + 2}Z`} fill={color} {...pen} />;
  }
  if (roof === "step") {
    const sw = Math.min(30, w * 0.4);
    return <rect x={x + w - sw - 6} y={y - 14} width={sw} height={16} fill={color} {...pen} />;
  }
  return null;
}

/** 가게 1층 앞모양: v 0 = 줄무늬 차양(기본), 1 = 큰 쇼윈도, 2 = 둥근 차양, 3 = 차양 없이 간판 띠 */
export function ShopFace({ f, v, color }: { f: Box; v: number; color: string }) {
  const base = f.y + f.h;
  const cx = f.x + f.w / 2;
  if (v === 1)
    return (
      <g>
        <rect x={f.x + 5} y={base - 30} width={f.w - 10} height={28} fill="var(--sky)" {...pen} strokeWidth={1.8} />
        <path d={`M${cx} ${base - 30}v28M${f.x + 5} ${base - 20}h${f.w - 10}`} fill="none" stroke="var(--porcelain)" strokeWidth={2} opacity={0.8} />
        <rect x={f.x} y={base - 36} width={f.w} height={6} fill={color} {...pen} strokeWidth={1.6} />
      </g>
    );
  if (v === 2) {
    const r = Math.min(22, f.w * 0.3);
    return (
      <g>
        <rect x={cx - 9} y={base - 24} width={18} height={24} fill="var(--espresso)" {...pen} strokeWidth={1.6} />
        <path d={`M${cx - r} ${base - 24}a${r} ${r * 0.8} 0 0 1 ${r * 2} 0Z`} fill={color} {...pen} strokeWidth={1.8} />
        <rect x={f.x + 6} y={base - 22} width={Math.max(0, cx - r - f.x - 12)} height={14} fill="var(--sky)" {...pen} strokeWidth={1.4} />
        <rect x={cx + r + 6} y={base - 22} width={Math.max(0, f.x + f.w - cx - r - 12)} height={14} fill="var(--sky)" {...pen} strokeWidth={1.4} />
      </g>
    );
  }
  return (
    <g>
      <rect x={f.x + 4} y={base - 24} width={f.w - 8} height={22} fill="var(--sky)" {...pen} strokeWidth={1.6} />
      <rect x={f.x} y={base - 34} width={f.w} height={10} fill={color} {...pen} strokeWidth={1.8} />
    </g>
  );
}

/**
 * 모모스 영도점 전용 그림. 확인한 자료(매장 소개 기사 · 리뷰): 봉래동 물양장의 선박 부품 항만 창고를 고친 매장,
 * '높은 천장과 넓은 면적', 밖은 산업적인 외관. → 기억에 남는 하나 = 크고 높은 창고 몸집을 과장(커다란 둥근 창고 지붕 + 골함석 벽).
 * 간판 · 입구 · 창의 실제 모양은 사진으로 확인하지 못해 단순하게만(코랄 팻말 하나, 큰 창고 문 하나).
 */
export function MomosYeongdo({ f, cx }: { f: Box; cx: number }) {
  const base = f.y + f.h;
  const domeH = Math.min(46, f.w * 0.34);
  const door = Math.min(70, f.w * 0.42);
  return (
    <g>
      <rect x={f.x} y={f.y} width={f.w} height={f.h} fill="var(--metal-hi)" {...pen} />
      <rect x={f.x} y={f.y} width={f.w} height={f.h} fill="url(#wp-metal)" />
      {/* 커다란 둥근 창고 지붕(높은 천장 과장) */}
      <path d={`M${f.x - 6} ${f.y + 3}Q${cx} ${f.y - domeH * 2} ${f.x + f.w + 6} ${f.y + 3}Z`} fill="var(--metal)" {...pen} />
      <path d={`M${f.x + 14} ${f.y - 2}Q${cx} ${f.y - domeH * 1.6} ${f.x + f.w - 14} ${f.y - 2}`} fill="none" stroke="var(--pen)" strokeWidth={1.4} opacity={0.4} />
      {/* 큰 창고 문 = 입구(안이 보이는 유리) */}
      <rect x={cx - door / 2} y={base - 40} width={door} height={40} fill="var(--sky)" {...pen} />
      <path d={`M${cx} ${base - 40}v40`} fill="none" {...pen} strokeWidth={1.6} />
      {/* 높은 창 줄 */}
      <path d={[0.14, 0.82].map((r) => `M${f.x + f.w * r} ${f.y + 10}h${f.w * 0.06}v${Math.max(8, f.h - 56)}h${-f.w * 0.06}Z`).join("")} fill="var(--sky-deep)" stroke="var(--pen)" strokeWidth={1.6} />
    </g>
  );
}
