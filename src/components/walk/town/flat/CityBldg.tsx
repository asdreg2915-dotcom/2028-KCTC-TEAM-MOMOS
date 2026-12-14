import { memo } from "react";
import { bbox, type TownBldg } from "@/lib/walk/town";
import { pen } from "./RpgGround";

const thin = pen(1.2);
const bold = pen(2);
const ROOF = ["var(--clay)", "var(--teal)", "var(--sky-deep)", "var(--cherry)"];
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
 * 만들어 넣은 동네 건물(귀여운 MMORPG 풍, 3/4 시점): 주택 = 큰 색 지붕 + 굴뚝 · 문 · 창 둘, 상가 = 평지붕 + 줄무늬 차양 · 큰 유리창 · 빈 간판 띠,
 * 빌라 = 벽돌색 벽 + 층마다 창 + 옥상 물탱크, 아파트 = 층마다 발코니 띠 + 계단실, 고층 = 유리벽 격자. 색은 v(0~3)로 바꿔 반복을 덜어 냄.
 * 가게 이름은 지어내지 않음(간판 띠는 비움). far = 멀리 볼 때 벽 + 지붕만
 */
export default memo(function CityBldg({ b, far }: { b: TownBldg; far: boolean }) {
  const [x, , x1, base] = bbox(b.p);
  const w = x1 - x;
  const h = wallOf(b);
  const top = base - h;
  const rh = roofOf(b);
  const v = (b.v ?? 0) % 4;
  const shade = <ellipse cx={x + w / 2} cy={base + 4} rx={w * 0.56} ry={12} fill="var(--pen)" opacity={0.12} />;
  if (b.k === "house" || b.k === "civic") {
    const e = 10;
    const roof = `M${x - e} ${top + 4}L${x + e + 6} ${top - rh}H${x + w - e - 6}L${x + w + e} ${top + 4}Z`;
    const civic = b.k === "civic";
    return (
      <g>
        {shade}
        <rect x={x} y={top} width={w} height={h} fill={civic ? "var(--porcelain)" : HOUSE_WALL[v]} {...bold} />
        {!far && (
          <g>
            <rect x={x + w / 2 - 12} y={base - 34} width={24} height={34} rx={9} fill="var(--roast-medium)" {...thin} />
            {[0.2, 0.8].map((f) => (
              <rect key={f} x={x + w * f - 12} y={top + 14} width={24} height={20} rx={5} fill="var(--sky)" {...thin} />
            ))}
            {!civic && <rect x={x + w * 0.72} y={top - rh - 6} width={16} height={rh * 0.6} fill="var(--stone)" {...thin} />}
          </g>
        )}
        <path d={roof} fill={civic ? "var(--charcoal)" : ROOF[v]} {...bold} />
        {!far && <path d={roof} fill="url(#rpg-tiles)" />}
        {!far && <path d={`M${x + e + 10} ${top - rh * 0.62}H${x + w - e - 10}`} stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round" opacity={0.5} />}
      </g>
    );
  }
  const roofFill = b.k === "tower" ? "var(--metal-hi)" : "var(--stone)";
  const wall = b.k === "tower" ? "var(--sky)" : b.k === "villa" ? VILLA_WALL[v] : b.k === "apt" ? "var(--porcelain)" : HOUSE_WALL[(v + 2) % 4];
  const floors = Math.max(1, Math.round((h - 30) / (b.k === "tower" ? 22 : b.k === "apt" ? 24 : 26)));
  const fh = (h - 12) / floors;
  const cols = Math.max(2, Math.floor(w / 40));
  const parts = [];
  if (!far) {
    if (b.k === "shop") {
      const aw = base - Math.min(h, 60) + 6;
      parts.push(<rect key="g" x={x + 10} y={aw + 16} width={w - 20} height={base - aw - 16} rx={3} fill="var(--sky)" {...thin} />);
      const n = Math.max(3, Math.round(w / 24));
      const sw = (w - 8) / n;
      parts.push(<path key="a" d={Array.from({ length: n }, (_, i) => `M${x + 4 + i * sw} ${aw}h${sw / 2}v16h-${sw / 2}Z`).join("")} fill={AWNING[v]} />);
      parts.push(<rect key="ab" x={x + 4} y={aw} width={w - 8} height={16} fill="none" {...thin} />);
      if (floors > 1) parts.push(<rect key="s" x={x + w * 0.2} y={top + 8} width={w * 0.6} height={14} rx={4} fill={AWNING[(v + 1) % 4]} opacity={0.85} {...thin} />);
      for (let f = 1; f < floors; f++)
        for (let c = 0; c < cols; c++) parts.push(<rect key={`w${f}-${c}`} x={x + 10 + (c * (w - 20)) / cols + 6} y={top + 30 + (f - 1) * fh} width={(w - 20) / cols - 12} height={fh * 0.5} rx={3} fill="var(--sky)" {...thin} />);
    } else if (b.k === "tower") {
      parts.push(<path key="g" d={Array.from({ length: floors }, (_, f) => `M${x + 4} ${top + 10 + f * fh}H${x + w - 4}`).join("") + Array.from({ length: cols - 1 }, (_, c) => `M${x + ((c + 1) * w) / cols} ${top + 4}V${base - 4}`).join("")} stroke="var(--porcelain)" strokeWidth={2} opacity={0.8} />);
      parts.push(<rect key="d" x={x + w / 2 - 18} y={base - 30} width={36} height={30} rx={3} fill="var(--indigo)" {...thin} />);
    } else {
      for (let f = 0; f < floors; f++) {
        const y = top + 10 + f * fh;
        if (b.k === "apt") parts.push(<rect key={`b${f}`} x={x + 6} y={y + fh * 0.55} width={w - 12} height={6} rx={2} fill="var(--metal)" />);
        for (let c = 0; c < cols; c++)
          if (!(f === floors - 1 && c === Math.floor(cols / 2))) parts.push(<rect key={`w${f}-${c}`} x={x + 8 + (c * (w - 16)) / cols + 5} y={y} width={(w - 16) / cols - 10} height={fh * 0.5} rx={3} fill="var(--sky)" {...thin} />);
      }
      parts.push(<rect key="d" x={x + w / 2 - 12} y={base - 30} width={24} height={30} rx={6} fill="var(--roast-medium)" {...thin} />);
    }
  }
  return (
    <g>
      {shade}
      <rect x={x} y={top} width={w} height={h} fill={wall} {...bold} />
      {parts}
      <path d={`M${x - 4} ${top + 2}L${x + 4} ${top - rh}H${x + w - 4}L${x + w + 4} ${top + 2}Z`} fill={roofFill} {...bold} />
      {!far && b.k === "villa" && <rect x={x + w * 0.66} y={top - rh * 0.8} width={w * 0.18} height={rh * 0.55} rx={8} fill="var(--sky-deep)" {...thin} />}
      {!far && b.k === "apt" && <rect x={x + w * 0.3} y={top - rh * 0.75} width={w * 0.24} height={rh * 0.5} fill="var(--porcelain)" {...thin} />}
    </g>
  );
});
