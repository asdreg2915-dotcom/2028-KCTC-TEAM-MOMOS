import { memo } from "react";
import { bbox, type Town, type TownBldg } from "@/lib/walk/town";
import type { Win } from "./Flora";
import CityBldg, { roofOf, wallOf } from "./CityBldg";
import { pen } from "./RpgGround";

const thin = pen(1.4);
const bold = pen(2);

/**
 * 귀여운 2D MMORPG 풍 건물(위에서 비스듬히 본 3/4 시점): 앞벽 + 그 위로 보이는 지붕 면(기와 무늬) + 굵은 외곽선, 발밑 옅은 그림자.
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

/** 발밑 옅은 둥근 그림자(MMORPG 관례, 아주 옅게) */
const Shade = ({ x, w, base }: { x: number; w: number; base: number }) => <ellipse cx={x + w / 2} cy={base + 4} rx={w * 0.58} ry={14} fill="var(--pen)" opacity={0.13} />;

/**
 * 모모스 영도 로스터리(실제 외관 특징 유지): 낮고 긴 회색 골함석 창고 · 파란 지붕(몸통보다 살짝 튀어나온 챙) · 곡면 벽 뒤 어두운 입구.
 * MMORPG 풍으로 지붕 면이 위에서 보이고, 앞마당에 커피 자루 · 화분 · 작은 간판. 얼굴 · 둥근 지붕 없음
 */
function Momos({ x, w, base, far }: { x: number; w: number; base: number; far: boolean }) {
  const h = Math.round(w / 3.4);
  const top = base - h;
  const brim = Math.round(w * 0.06);
  const roofH = Math.round(h * 0.75);
  const cx = x + w * 0.62;
  const cw = w * 0.24;
  const roof = `M${x - brim} ${top + 6}L${x + brim} ${top - roofH}H${x + w - brim}L${x + w + brim} ${top + 6}Z`;
  return (
    <g>
      <Shade x={x} w={w} base={base} />
      <rect x={x} y={top} width={w} height={h} fill="var(--metal-hi)" {...bold} />
      {!far && <path d={Array.from({ length: Math.floor(w / 20) }, (_, i) => `M${x + 10 + i * 20} ${top + 6}V${base - 4}`).join("")} stroke="var(--metal)" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />}
      <rect x={cx - cw * 0.55} y={base - h * 0.7} width={cw * 0.7} height={h * 0.7} rx={6} fill="var(--charcoal)" {...thin} />
      <path d={`M${cx} ${base}V${top + 8}Q${cx + cw} ${top + 8} ${cx + cw} ${base - h * 0.38}V${base}Z`} fill="var(--porcelain)" {...bold} />
      {/* 지붕 면(위에서 보임) + 앞 챙 */}
      <path d={roof} fill="var(--sky-deep)" {...bold} />
      {!far && <path d={roof} fill="url(#rpg-tiles)" />}
      <path d={`M${x + brim * 1.5} ${top - roofH * 0.55}H${x + w - brim * 1.5}`} stroke="var(--sky)" strokeWidth={5} strokeLinecap="round" />
      <rect x={x - brim} y={top - 2} width={w + brim * 2} height={14} rx={6} fill="var(--indigo)" {...bold} />
      {!far && (
        <g>
          <rect x={x + w * 0.1} y={top + h * 0.22} width={w * 0.3} height={h * 0.26} rx={5} fill="var(--alt)" {...thin} />
          <text x={x + w * 0.25} y={top + h * 0.22 + h * 0.18} textAnchor="middle" fontSize={h * 0.15} fontWeight={800} fill="var(--porcelain)">
            MOMOS
          </text>
          {/* 앞마당: 커피 자루 둘 · 화분 */}
          <path d={`M${x + w * 0.08} ${base + 30}q-4-22 12-26q16 4 12 26Z M${x + w * 0.18} ${base + 30}q-4-22 12-26q16 4 12 26Z`} fill="var(--straw)" {...thin} />
          <rect x={x + w * 0.9} y={base + 8} width={22} height={18} rx={4} fill="var(--clay)" {...thin} />
          <circle cx={x + w * 0.9 + 11} cy={base + 2} r={14} fill="var(--leaf)" {...thin} />
        </g>
      )}
    </g>
  );
}

type HouseProps = { x: number; w: number; base: number; h: number; roofH: number; wall: string; roof: string; far: boolean; rows: number; door?: boolean; glass?: boolean; flags?: boolean; siren?: boolean; awning?: boolean };

/** 다른 랜드마크: 앞벽 + 지붕 면 + (가까이서만) 창 · 문 · 깃발 · 경광등 · 줄무늬 차양 */
function House({ x, w, base, h, roofH, wall, roof, far, rows, door, glass, flags, siren, awning }: HouseProps) {
  const top = base - h;
  const e = 8;
  const shape = `M${x - e} ${top + 4}L${x + e} ${top - roofH}H${x + w - e}L${x + w + e} ${top + 4}Z`;
  const win = [];
  if (!far)
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < Math.floor(w / 46); c++) win.push(<rect key={`${r}-${c}`} x={x + 14 + c * 46} y={top + 14 + r * 30} width={22} height={18} rx={4} fill="var(--sky)" {...thin} />);
  return (
    <g>
      <Shade x={x} w={w} base={base} />
      <rect x={x} y={top} width={w} height={h} fill={wall} {...bold} />
      {win}
      {!far && glass && <rect x={x + w * 0.32} y={base - h * 0.42} width={w * 0.36} height={h * 0.42} rx={4} fill="var(--sky)" {...thin} />}
      {!far && door && <rect x={x + w / 2 - 12} y={base - 32} width={24} height={32} rx={8} fill="var(--roast-medium)" {...thin} />}
      {!far && awning && <path d={Array.from({ length: 6 }, (_, i) => `M${x + 6 + (i * (w - 12)) / 6} ${base - h * 0.5}h${(w - 12) / 12}v14h-${(w - 12) / 12}Z`).join("")} fill="var(--cherry)" />}
      <path d={shape} fill={roof} {...bold} />
      {!far && <path d={shape} fill="url(#rpg-tiles)" />}
      {!far && flags && [0.2, 0.8].map((f) => <path key={f} d={`M${x + w * f} ${top - roofH}v-40l26 8-26 8`} fill="var(--butter)" {...thin} />)}
      {!far && siren && <rect x={x + w / 2 - 10} y={top - roofH - 14} width={20} height={14} rx={6} fill="var(--sky-deep)" {...thin} />}
    </g>
  );
}

/** 그림 꼭대기까지 높이(이름표를 지붕 위에 띄우는 자리) */
export function artHeight(b: TownBldg) {
  const [x0, , x1] = bbox(b.p);
  if (b.id === "momos") {
    const h = (x1 - x0) / 3.4;
    return Math.round(h + h * 0.75);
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
