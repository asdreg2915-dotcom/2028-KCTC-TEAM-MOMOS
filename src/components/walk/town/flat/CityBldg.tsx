import { memo } from "react";
import { bbox, type TownBldg } from "@/lib/walk/town";
import { bold, Bush, Door, Shade, thin, WallShade, Win } from "./bldgBits";

/** 차분한 지붕 색(테라코타 · 하늘 · 청록 · 자두) */
const ROOF = ["var(--clay)", "var(--sky-deep)", "var(--teal)", "var(--plum)"];
const FLOWER = ["var(--rose)", "var(--butter)", "var(--lilac)", "var(--cherry)"];
const HOUSE_WALL = ["var(--ivory)", "var(--straw)", "var(--porcelain)", "var(--sand)"];
const VILLA_WALL = ["var(--clay)", "var(--straw)", "var(--porcelain)", "var(--rattan)"];
const AWNING = ["var(--cherry)", "var(--teal)", "var(--tangerine)", "var(--lilac)"];

/** 앞벽 높이(그림 단위): 종류 · 층수로 */
export function wallOf(b: TownBldg) {
  const lv = Math.max(1, b.lv);
  if (b.k === "house") return 50 + (lv - 1) * 22;
  if (b.k === "shop") return 52 + (lv - 1) * 26;
  if (b.k === "villa") return 34 + lv * 26;
  if (b.k === "apt") return 30 + lv * 24;
  if (b.k === "tower") return 30 + lv * 22;
  return 64;
}
/** 지붕 면 높이(위에서 보이는 깊이) */
export const roofOf = (b: TownBldg) => {
  const [, y0, , y1] = bbox(b.p);
  return Math.round((y1 - y0) * (b.k === "house" || b.k === "civic" ? 0.7 : 0.5));
};

/**
 * 만들어 넣은 동네 건물(귀여운 MMORPG 풍, 3/4 시점). 공통 = 비스듬한 땅 그림자 · 벽 오른쪽 그늘 · 기초 띠 · 처마 그늘.
 * 주택 = 기와 지붕(용마루 · 처마 띠) + 둥근 문 · 창 둘 · 덤불 하나,
 * 상가 = 평지붕 + 빈 간판 판 · 줄무늬 차양 · 진열창, 빌라 = 층마다 창, 아파트 = 층마다 발코니 띠 + 꼭대기 색 띠, 고층 = 유리벽 반사.
 * 소품은 덜어 냄(사용자 요청: 덕지덕지 붙인 느낌 없이) — 옥상 물건 · 디딤돌 · 굴뚝 · 벽돌 무늬 · 창 난간 없음. 색은 v(0~3)로 바꿔 반복을 덜어 냄.
 * 가게 이름은 지어내지 않음(간판 판은 비움). far = 멀리 볼 때 벽 + 지붕만
 */
export default memo(function CityBldg({ b, far }: { b: TownBldg; far: boolean }) {
  const [x, , x1, base] = bbox(b.p);
  const w = x1 - x;
  const h = wallOf(b);
  const top = base - h;
  const rh = roofOf(b);
  const v = (b.v ?? 0) % 4;
  const eave = <rect x={x} y={top} width={w} height={7} fill="var(--pen)" opacity={0.16} />;
  if (b.k === "house" || b.k === "civic") {
    const e = 12;
    const roof = `M${x - e} ${top + 6}L${x + e + 8} ${top - rh}H${x + w - e - 8}L${x + w + e} ${top + 6}Z`;
    const civic = b.k === "civic";
    const ww = Math.min(26, w * 0.2);
    return (
      <g>
        <Shade x={x} w={w} base={base} h={h} />
        <rect x={x} y={top} width={w} height={h} fill={civic ? "var(--porcelain)" : HOUSE_WALL[v]} {...bold} />
        {!far && (
          <g>
            <WallShade x={x} top={top} w={w} h={h} />
            {eave}
            {[0.22, 0.78].map((f, i) => (
              <Win key={f} x={x + w * f - ww / 2} y={top + 14} w={ww} h={ww * 0.8} flower={i === 0 && v % 2 ? FLOWER[v] : undefined} />
            ))}
            <Door cx={x + w / 2} base={base} color={civic ? "var(--indigo)" : v % 2 ? "var(--teal)" : "var(--roast-medium)"} />
            <Bush x={x + 8} y={base + 2} />
          </g>
        )}
        <path d={roof} fill={civic ? "var(--charcoal)" : ROOF[v]} {...bold} />
        {!far && (
          <g>
            <path d={roof} fill="url(#rpg-tiles)" />
            <path d={`M${x - e} ${top + 6}H${x + w + e}`} stroke="var(--pen)" strokeWidth={5} opacity={0.22} />
            <path d={`M${x + e + 10} ${top - rh + 3}H${x + w - e - 10}`} stroke="var(--porcelain)" strokeWidth={5} strokeLinecap="round" opacity={0.45} />
          </g>
        )}
      </g>
    );
  }
  const wall = b.k === "tower" ? "var(--sky)" : b.k === "villa" ? VILLA_WALL[v] : b.k === "apt" ? "var(--porcelain)" : HOUSE_WALL[(v + 2) % 4];
  const floors = Math.max(1, Math.round((h - 30) / (b.k === "tower" ? 22 : b.k === "apt" ? 24 : 26)));
  const fh = (h - 12) / floors;
  const cols = Math.max(2, Math.floor(w / 44));
  const cw = (w - 16) / cols;
  const parts = [];
  if (!far) {
    parts.push(<WallShade key="ws" x={x} top={top} w={w} h={h} />);
    parts.push(<g key="ev">{eave}</g>);
    if (b.k === "shop") {
      const aw = base - Math.min(h, 62) + 6;
      parts.push(<rect key="sg" x={x + w * 0.16} y={aw - 22} width={w * 0.68} height={16} rx={3} fill="var(--porcelain)" stroke={AWNING[v]} strokeWidth={3} />);
      parts.push(<rect key="g" x={x + 10} y={aw + 20} width={w * 0.58} height={base - aw - 24} rx={3} fill="var(--sky)" {...thin} />);
      parts.push(<Door key="dr" cx={x + w * 0.82} base={base} w={22} h={36} color="var(--sky-deep)" />);
      const n = Math.max(4, Math.round(w / 22));
      const sw = (w - 4) / n;
      parts.push(<path key="a" d={Array.from({ length: n }, (_, i) => (i % 2 ? "" : `M${x + 2 + i * sw} ${aw}h${sw}v18h-${sw}Z`)).join("")} fill={AWNING[v]} />);
      parts.push(<rect key="ab" x={x + 2} y={aw} width={w - 4} height={18} fill="none" {...thin} />);
      for (let f = 1; f < floors; f++) for (let c = 0; c < cols; c++) parts.push(<Win key={`w${f}-${c}`} x={x + 8 + c * cw + cw * 0.2} y={top + 16 + (f - 1) * fh} w={cw * 0.6} h={fh * 0.42} />);
    } else if (b.k === "tower") {
      parts.push(<path key="g" d={Array.from({ length: floors }, (_, f) => `M${x + 4} ${top + 10 + f * fh}H${x + w - 4}`).join("") + Array.from({ length: cols - 1 }, (_, c) => `M${x + ((c + 1) * w) / cols} ${top + 4}V${base - 4}`).join("")} stroke="var(--porcelain)" strokeWidth={2} opacity={0.8} />);
      parts.push(<path key="r" d={`M${x + w * 0.2} ${base - 20}L${x + w * 0.55} ${top + 20}M${x + w * 0.35} ${base - 10}L${x + w * 0.7} ${top + 30}`} stroke="var(--porcelain)" strokeWidth={8} strokeLinecap="round" opacity={0.35} />);
      parts.push(<rect key="d" x={x + w / 2 - 18} y={base - 30} width={36} height={30} rx={3} fill="var(--indigo)" {...thin} />);
    } else {
      if (b.k === "apt") parts.push(<rect key="tp" x={x} y={top + 7} width={w} height={6} fill={ROOF[v]} />);
      for (let f = 0; f < floors; f++) {
        const y = top + 16 + f * fh;
        for (let c = 0; c < cols; c++)
          if (!(f === floors - 1 && c === Math.floor(cols / 2))) {
            const wx = x + 8 + c * cw + cw * 0.18;
            parts.push(<Win key={`w${f}-${c}`} x={wx} y={y} w={cw * 0.64} h={fh * 0.42} flower={b.k === "villa" && f === floors - 1 && c === 0 ? FLOWER[v] : undefined} />);
          }
        if (b.k === "apt") parts.push(<rect key={`b${f}`} x={x + 4} y={y + fh * 0.5} width={w - 8} height={7} rx={2} fill="var(--metal)" {...thin} />);
      }
      parts.push(<Door key="d" cx={x + w / 2} base={base} w={26} h={32} color="var(--roast-medium)" />);
    }
  }
  const roofFill = b.k === "tower" ? "var(--metal-hi)" : b.k === "shop" ? "var(--metal-hi)" : "var(--stone)";
  const roof = `M${x - 4} ${top + 2}L${x + 4} ${top - rh}H${x + w - 4}L${x + w + 4} ${top + 2}Z`;
  return (
    <g>
      <Shade x={x} w={w} base={base} h={h} />
      <rect x={x} y={top} width={w} height={h} fill={wall} {...bold} />
      {parts}
      <path d={roof} fill={roofFill} {...bold} />
      {!far && (
        <g>
          {/* 옥상 난간(안쪽 테두리) */}
          <path d={`M${x + 8} ${top - 4}L${x + 13} ${top - rh + 8}H${x + w - 13}L${x + w - 8} ${top - 4}Z`} fill="var(--pen)" opacity={0.08} />
          <path d={`M${x + 10} ${top - rh + 4}H${x + w - 10}`} stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round" opacity={0.5} />
        </g>
      )}
    </g>
  );
});
