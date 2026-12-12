import { memo } from "react";
import { bbox, bldgTall, type TownBldg } from "@/lib/walk/town";
import { pen } from "./frontParts";
import { pickRoof, pickWall } from "./palette";
import { Bands, Mullions, Roller, RoofTop, Sign, Tank, WallAwning, Windows } from "./polyParts";

const AWNING = ["alt", "teal", "sage", "tangerine", "navy", "rose"];
const TEX: Partial<Record<TownBldg["k"], string>> = { villa: "url(#wp-brick)", factory: "url(#wp-metal)", shed: "url(#wp-metal)", tower: "url(#wp-glass)" };

/**
 * 실물 지도 건물 한 채(비스듬히 내려다본 모양): 발자국을 앞면 높이만큼 위로 올린 지붕 +
 * 남쪽(보는 쪽)을 향한 벽만 그림. 종류마다: 빌라 벽돌 · 아파트 발코니 띠와 옥상 계단실 · 고층 유리와 안테나 ·
 * 상가 1층 차양과 간판 · 공장 톱니 지붕과 굴뚝 · 창고 셔터 · 교회 첨탑 · 학교 깃발 · 주택 기와와 용마루
 */
export default memo(function BldgPoly({ b, upm }: { b: TownBldg; upm: number }) {
  const p = b.p;
  const n = p.length / 2;
  const T = b.k === "roof" ? 10 : bldgTall(b, upm);
  let area = 0;
  for (let i = 0; i < n; i++) area += p[i * 2] * p[((i + 1) % n) * 2 + 1] - p[((i + 1) % n) * 2] * p[i * 2 + 1];
  const cw = area > 0;
  const roof = `var(--${pickRoof(b)})`;
  const wall = `var(--${pickWall(b)})`;
  const walls: { d: string; side: boolean; key: number; y: number; ax: number; ay: number; bx: number; by: number }[] = [];
  for (let i = 0; i < n; i++) {
    const ax = p[i * 2];
    const ay = p[i * 2 + 1];
    const bx = p[((i + 1) % n) * 2];
    const by = p[((i + 1) % n) * 2 + 1];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    // 바깥쪽 법선(화면 좌표에서 시계 방향 도형이면 진행 방향의 왼쪽)
    const ny = (cw ? ax - bx : bx - ax) / len;
    const nx = (cw ? by - ay : ay - by) / len;
    if (ny <= 0.05) continue;
    walls.push({ d: `M${ax} ${ay}L${bx} ${by}L${bx} ${by - T}L${ax} ${ay - T}Z`, side: Math.abs(nx) > ny, key: i, y: Math.max(ay, by), ax, ay, bx, by });
  }
  walls.sort((a, z) => a.y - z.y);
  const top = Array.from({ length: n }, (_, i) => `${p[i * 2]} ${p[i * 2 + 1] - T}`).join("L");
  const floors = b.k === "roof" ? 0 : Math.min(Math.round(b.lv), Math.max(1, Math.floor(T / 22)));
  const front = walls.reduce<(typeof walls)[number] | null>((m, w) => (!m || Math.hypot(w.bx - w.ax, w.by - w.ay) > Math.hypot(m.bx - m.ax, m.by - m.ay) ? w : m), null);
  const [x0, , x1] = bbox(p);
  const sign = b.k === "momos" ? "MOMOS COFFEE" : b.k === "shop" && b.n && x1 - x0 > 12 * upm ? b.n.slice(0, 8) : null;

  const [, y0, , y3] = bbox(p);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y3) / 2 - T;
  const r = Math.min(x1 - x0, y3 - y0) / 2;
  const k = b.k;
  const glass = k === "shop" || k === "apt" || k === "villa" || k === "civic" || k === "house";

  return (
    <g>
      {walls.map((w) => (
        <g key={w.key}>
          <path d={w.d} fill={wall} {...pen} />
          {TEX[k] && <path d={w.d} fill={TEX[k]} />}
          {w.side && <path d={w.d} fill="var(--charcoal)" opacity={0.14} />}
          {k === "tower" ? <Mullions w={w} T={T} upm={upm} /> : k !== "factory" && k !== "shed" && floors > 0 && <Windows w={w} T={T} floors={floors} upm={upm} glass={glass} />}
          {k === "apt" && floors > 2 && <Bands w={w} T={T} floors={floors} band={`var(--${pickRoof(b) === "stone" ? "teal" : "clay"})`} />}
        </g>
      ))}
      {front && (k === "shop" || k === "momos") && <WallAwning w={front} color={k === "momos" ? "var(--alt)" : `var(--${AWNING[Math.abs((p[0] * 3 + p[1] * 5) | 0) % AWNING.length]})`} />}
      {front && (k === "shed" || k === "factory") && Math.hypot(front.bx - front.ax, front.by - front.ay) > 8 * upm && <Roller w={front} T={T} />}
      <path d={`M${top}Z`} fill={roof} {...pen} strokeWidth={k === "temple" ? 4 : 2.4} />
      {(k === "shed" || k === "factory") && <path d={`M${top}Z`} fill="url(#wp-metal)" opacity={0.6} />}
      {k === "house" && <path d={`M${top}Z`} fill="url(#wp-tile)" opacity={0.5} />}
      {k === "temple" && <path d={`M${top}Z`} fill="url(#wp-tile)" opacity={0.7} />}
      {r > 3 * upm && <RoofTop k={k} cx={cx} cy={cy} r={r} />}
      {k === "villa" && b.lv >= 3 && r > 2 * upm && <Tank x={cx} y={cy} />}
      {front && sign && <Sign w={front} text={sign} momos={k === "momos"} />}
    </g>
  );
});
