import { memo } from "react";
import { bbox, type Town, type TownBldg } from "@/lib/walk/town";
import type { Win } from "./Flora";
import CityBldg, { roofOf, wallOf } from "./CityBldg";
import { Shade } from "./bldgBits";
import { bold, quad, roofPath, thin } from "./wonk";

/**
 * 건물(위에서 비스듬히 본 3/4 시점): 삐뚤한 직선 앞벽 + 매트한 지붕 면 + 발밑 납작한 그림자(규칙 = wonk.ts).
 * 발자국 상자의 남쪽 끝(base)이 땅에 닿는 선. far = 멀리 볼 때(창 · 장식 없이 덩어리만)
 */
const Building = memo(function Landmark({ b, far }: { b: TownBldg; far: boolean }) {
  const [x0, , x1, base] = bbox(b.p);
  const w = x1 - x0;
  if (!b.id || b.id === "domoheon") return <CityBldg b={b} far={far} />;
  if (b.id === "momos") return <Momos x={x0} w={w} base={base} far={far} />;
  if (b.id === "lotte") return <House x={x0} w={w} base={base} h={110} roofH={70} wall="var(--stone)" roof="var(--clay)" far={far} rows={2} glass flags />;
  if (b.id === "police") return <House x={x0} w={w} base={base} h={62} roofH={46} wall="var(--porcelain)" roof="var(--navy)" far={far} rows={1} door siren />;
  if (b.id === "homeplus") return <House x={x0} w={w} base={base} h={58} roofH={50} wall="var(--porcelain)" roof="var(--teal)" far={far} rows={0} glass awning />;
  return <House x={x0} w={w} base={base} h={56} roofH={40} wall="var(--stone)" roof="var(--clay)" far={far} rows={1} door />;
});

/**
 * 모모스 영도 로스터리(사용자가 알려 준 실제 모습): 회색 무광 벽 · 파란 지붕 · 왼쪽부터 문 · 창 · 창 · 실제 MOMOS 로고.
 * 직선으로 살짝 삐뚤하게(사용자 선택: '하찮은' 1번, 얼굴 없음). 창 안 = 로스터 · 커피 바. 그림은 폭 309 기준으로 그려 건물 폭에 맞춤
 */
function Momos({ x, w, base, far }: { x: number; w: number; base: number; far: boolean }) {
  return (
    <g transform={`translate(${x - (4 * w) / 309} ${base}) scale(${w / 309})`} strokeWidth={2}>
      <path d="M-6 0H330L318 10H6Z" fill="var(--pen)" opacity={0.13} />
      <path d="M8 0L4 -112L313 -115L310 0Z" fill="var(--matte)" {...bold} />
      <path d="M7 -112L311 -115V-104L7 -101Z" fill="var(--matte-deep)" />
      <path d="M26 0L24 -62L62 -64L63 0Z" fill="var(--charcoal)" {...bold} />
      <path d="M86 -16L84 -72L183 -74L184 -17ZM203 -17L204 -75L296 -72L295 -15Z" fill="var(--window)" {...bold} />
      {!far && (
        <g>
          <path d="M53 -34v9" stroke="var(--butter)" strokeWidth={5} />
          <path d="M134 -73L135 -17M250 -74L249 -16" {...thin} />
          <path d="M98 -17V-42H122V-17ZM102 -42L99 -53H121L118 -42Z" fill="var(--charcoal)" {...thin} />
          <path d="M106 -33h8v8h-8Z" fill="var(--tangerine)" />
          <path d="M214 -16V-33H240V-16Z" fill="var(--porcelain)" {...thin} />
        </g>
      )}
      <image href="/brand/momos-word.png" x={96} y={-97} width={128} height={16} transform="rotate(-.6 160 -90)" />
      <path d="M-14 -112L24 -168L290 -174L332 -114Z" fill="var(--slate-blue)" {...bold} />
      <path d="M-17 -103L-16 -118L335 -121L333 -106Z" fill="var(--slate-deep)" {...bold} />
    </g>
  );
}

type HouseProps = { x: number; w: number; base: number; h: number; roofH: number; wall: string; roof: string; far: boolean; rows: number; door?: boolean; glass?: boolean; flags?: boolean; siren?: boolean; awning?: boolean };

/** 다른 랜드마크: 앞벽 + 지붕 면 + (가까이서만) 창 · 문 · 깃발 · 경광등 · 줄무늬 차양 */
function House({ x, w, base, h, roofH, wall, roof, far, rows, door, glass, flags, siren, awning }: HouseProps) {
  const top = base - h;
  const e = 8;
  const shape = roofPath(x, w, top, roofH, e, e, 3);
  const win = [];
  if (!far)
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < Math.floor(w / 46); c++) win.push(<path key={`${r}-${c}`} d={quad(x + 14 + c * 46, top + 14 + r * 30, 22, 18)} fill="var(--window)" {...thin} />);
  return (
    <g>
      <Shade x={x} w={w} base={base} />
      <rect x={x} y={top} width={w} height={h} fill={wall} {...bold} />
      {win}
      {!far && glass && <rect x={x + w * 0.32} y={base - h * 0.42} width={w * 0.36} height={h * 0.42} fill="var(--window)" {...thin} />}
      {!far && door && <rect x={x + w / 2 - 12} y={base - 32} width={24} height={32} fill="var(--roast-medium)" {...thin} />}
      {!far && awning && <path d={Array.from({ length: 6 }, (_, i) => `M${x + 6 + (i * (w - 12)) / 6} ${base - h * 0.5}h${(w - 12) / 12}v14h-${(w - 12) / 12}Z`).join("")} fill="var(--cherry)" />}
      <path d={shape} fill={roof} {...bold} />
      {!far && flags && [0.2, 0.8].map((f) => <path key={f} d={`M${x + w * f} ${top - roofH}v-40l26 8-26 8`} fill="var(--butter)" {...thin} />)}
      {!far && siren && <rect x={x + w / 2 - 10} y={top - roofH - 14} width={20} height={14} fill="var(--sky-deep)" {...thin} />}
    </g>
  );
}

/** 그림 꼭대기까지 높이(이름표를 지붕 위에 띄우는 자리) */
export function artHeight(b: TownBldg) {
  const [x0, , x1] = bbox(b.p);
  if (b.id === "momos") {
    return Math.round(((x1 - x0) * 174) / 309);
  }
  return { lotte: 220, police: 126, homeplus: 108 }[b.id ?? ""] ?? wallOf(b) + roofOf(b);
}

/** 보이는 칸(+ 키 큰 건물이 아래에서 올라오는 몫) 안 건물만, 바닥선 y 와 함께(캐릭터 앞뒤 나누기용) */
export function visibleBldgs(town: Town, boxes: number[][], win: Win, far: boolean) {
  return town.bldgs.flatMap((b, i) => {
    const [x0, , x1, base] = boxes[i];
    return x1 > win.x0 && x0 < win.x1 && base > win.y0 && base - 500 < win.y1 ? [{ y: base, el: <Building key={`b${i}`} b={b} far={far} /> }] : [];
  });
}
