import { memo } from "react";
import { bbox, type TownBldg } from "@/lib/walk/town";
import { Door, Eave, Shade, Win } from "./bldgBits";
import { bold, hash, off, quad, roofPath, thin } from "./wonk";

/** 매트한 지붕 · 벽 색(v 로 돌려 써 반복을 덜어 냄) */
const ROOF = ["var(--clay)", "var(--slate-deep)", "var(--sage)", "var(--plum)"];
const FLAT_ROOF = ["var(--matte-deep)", "var(--slate-deep)", "var(--clay)", "var(--teal)"];
const WALL = ["var(--ivory)", "var(--straw)", "var(--rose)", "var(--matte)"];
const TALL_WALL = ["var(--rattan)", "var(--ivory)", "var(--roast-light)", "var(--straw)"];
const AWNING = ["var(--cherry)", "var(--teal)", "var(--tangerine)", "var(--slate-deep)"];
const DOOR = ["var(--roast-medium)", "var(--teal)", "var(--charcoal)", "var(--roast-dark)"];

/** 앞벽 높이(그림 단위): 종류 · 층수 · 키 배율로 */
export function wallOf(b: TownBldg) {
  const lv = Math.max(1, b.lv);
  const h = b.k === "house" ? 50 + (lv - 1) * 22 : b.k === "shop" ? 52 + (lv - 1) * 26 : b.k === "villa" ? 34 + lv * 26 : b.k === "apt" ? 30 + lv * 24 : b.k === "tower" ? 30 + lv * 22 : 64;
  return Math.round(h * (b.u ?? 1));
}
const pitched = (b: TownBldg) => b.k === "house" || b.k === "civic";
/** 지붕 면 높이(위에서 보이는 깊이) */
export const roofOf = (b: TownBldg) => {
  const [, y0, , y1] = bbox(b.p);
  return Math.round((y1 - y0) * (pitched(b) ? 0.7 : 0.5));
};

/**
 * 동네 건물: 모모스 영도점과 같은 규칙(사용자 요청) — 삐뚤한 직선 벽 + 매트한 단색 지붕 + 기운 문 + 크기가 조금씩 다른 창.
 * 주택 = 경사 지붕, 문이 왼쪽 · 가운데 · 오른쪽 중 하나 / 상가 = 납작한 지붕 + 줄무늬 차양 + 큰 창(간판 글자 없음)
 * 빌라 · 아파트 · 고층 = 납작한 지붕 + 층마다 창. far = 멀리 볼 때 벽 + 지붕만
 */
export default memo(function CityBldg({ b, far }: { b: TownBldg; far: boolean }) {
  const [x, , x1, base] = bbox(b.p);
  const w = x1 - x;
  const h = wallOf(b);
  const u = b.u ?? 1;
  const top = base - h;
  const rh = roofOf(b);
  const v = (b.v ?? 0) % 4;
  const lean = off(x, base, 3);
  const tall = b.k === "villa" || b.k === "apt" || b.k === "tower";
  const wall = b.k === "civic" ? "var(--porcelain)" : tall ? TALL_WALL[v] : WALL[v];
  const dw = Math.min(30 * u, w * 0.24);
  const dh = Math.min(38 * u, h * 0.72);
  const parts = [];
  if (!far && pitched(b)) {
    // 문 자리(0 왼쪽 · 1 가운데 · 2 오른쪽)를 뺀 나머지 두 칸에 창
    const at = Math.floor(hash(x + 5, base) * 3);
    const cw = w / 3;
    for (let i = 0; i < 3; i++) {
      const cx = x + cw * (i + 0.5);
      if (i === at) parts.push(<Door key="d" cx={cx} base={base} w={dw} h={dh} color={DOOR[v]} />);
      else parts.push(<Win key={i} x={cx - cw * 0.33} y={top + h * 0.3 + off(cx, base, 3)} w={cw * 0.62 + off(base, cx, 4)} h={h * 0.36} />);
    }
  } else if (!far && b.k === "shop") {
    const low = Math.min(h, 52 * u);
    const aw = base - low * 0.86;
    const right = v % 2 === 1;
    const gx = x + (right ? 12 : dw + 26);
    parts.push(<Door key="d" cx={right ? x1 - 14 - dw / 2 : x + 14 + dw / 2} base={base} w={dw} h={low * 0.58} color={DOOR[(v + 2) % 4]} />);
    parts.push(<Win key="g" x={gx} y={aw + low * 0.34} w={w - dw - 40} h={low * 0.38} />);
    const n = Math.max(5, Math.round(w / 26));
    const sw = (w + 12) / n;
    const ah = low * 0.24;
    parts.push(<path key="a0" d={quad(x - 6, aw, w + 12, ah, 1.5)} fill="var(--porcelain)" {...thin} />);
    parts.push(<path key="a" d={Array.from({ length: n }, (_, i) => (i % 2 ? "" : `M${x - 6 + i * sw} ${aw + 1}h${sw}v${ah - 1}h${-sw}Z`)).join("")} fill={AWNING[v]} />);
    if (h > low + 20) for (let c = 0; c < 3; c++) parts.push(<Win key={c} x={x + w * (0.12 + c * 0.29)} y={top + 18 + off(c, x, 2)} w={w * 0.18} h={(h - low) * 0.5} />);
  } else if (!far) {
    const floors = Math.max(1, Math.round((h / u - 30) / (b.k === "tower" ? 22 : b.k === "apt" ? 24 : 26)));
    const fh = (h - 14) / floors;
    const cols = Math.max(2, Math.round(w / (52 * Math.min(u, 1.3))));
    const cw = (w - 16) / cols;
    for (let f = 0; f < floors; f++)
      for (let c = 0; c < cols; c++) {
        const cx = x + 8 + c * cw + cw / 2;
        if (f === floors - 1 && c === v % cols) parts.push(<Door key="d" cx={cx} base={base} w={Math.min(dw, cw * 0.7)} h={fh * 0.86} color={DOOR[v]} />);
        else parts.push(<Win key={`${f}-${c}`} x={cx - cw * 0.3} y={top + 18 + f * fh + off(f, c + x, 1.5)} w={cw * 0.6} h={fh * 0.48} />);
      }
  }
  const eh = pitched(b) ? 0 : 9 * u;
  return (
    <g>
      <Shade x={x} w={w} base={base} />
      <path d={`M${x + lean} ${top}L${x1 + lean * 0.5} ${top}L${x1 - 1} ${base}L${x + 1} ${base}Z`} fill={wall} {...bold} />
      {!far && <Eave x={x} top={top} w={w} />}
      {parts}
      <path d={pitched(b) ? roofPath(x, w, top, rh, 14, w * 0.12, off(base, x, 4)) : roofPath(x, w, top, rh, 5, 8, off(base, x, 3))} fill={pitched(b) ? ROOF[b.k === "civic" ? 1 : v] : FLAT_ROOF[v]} {...bold} />
      {!far && eh > 0 && <path d={quad(x - 7, top - eh + 3, w + 14, eh, 1.5)} fill="var(--ivory-deep)" {...thin} />}
    </g>
  );
});
