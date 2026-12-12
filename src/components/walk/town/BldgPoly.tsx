import { memo } from "react";
import { bbox, bldgTall, type TownBldg } from "@/lib/walk/town";
import { pickRoof, pickWall } from "./palette";

const pen = { stroke: "var(--pen)", strokeWidth: 2.4, strokeLinejoin: "round" as const };

/**
 * 실물 지도 건물 한 채(비스듬히 내려다본 모양): 발자국을 앞면 높이만큼 위로 올린 지붕 +
 * 남쪽(보는 쪽)을 향한 벽만 그림. 벽에는 층마다 창, 가게 이름 · 모모스커피 간판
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

  return (
    <g>
      {walls.map((w) => (
        <g key={w.key}>
          <path d={w.d} fill={wall} {...pen} />
          {w.side && <path d={w.d} fill="var(--charcoal)" opacity={0.14} />}
          {floors > 0 && <Windows w={w} T={T} floors={floors} upm={upm} glass={b.k === "shop" || b.k === "apt"} />}
        </g>
      ))}
      <path d={`M${top}Z`} fill={roof} {...pen} />
      {b.k === "shed" && <path d={`M${top}Z`} fill="url(#wp-metal)" opacity={0.6} />}
      {b.k === "house" && <path d={`M${top}Z`} fill="url(#wp-tile)" opacity={0.5} />}
      {b.k === "apt" && b.lv >= 5 && <Tank x={(x0 + x1) / 2} y={(bbox(p)[1] + bbox(p)[3]) / 2 - T} />}
      {front && sign && <Sign w={front} text={sign} momos={b.k === "momos"} />}
    </g>
  );
});

type Wall = { ax: number; ay: number; bx: number; by: number };
const at = (w: Wall, u: number, v: number) => `${w.ax + (w.bx - w.ax) * u} ${w.ay + (w.by - w.ay) * u - v}`;

/** 층마다 창(벽 길이 4m 마다 하나, 한 벽에 최대 6열) */
function Windows({ w, T, floors, upm, glass }: { w: Wall; T: number; floors: number; upm: number; glass: boolean }) {
  const len = Math.hypot(w.bx - w.ax, w.by - w.ay);
  const cols = Math.min(6, Math.floor(len / (4 * upm)));
  if (cols < 1) return null;
  const rows = Math.min(floors, 7);
  const fh = (T - 8) / rows;
  const d: string[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const u0 = (c + 0.3) / cols;
      const u1 = (c + 0.7) / cols;
      const v0 = 6 + r * fh + fh * 0.3;
      const v1 = 6 + r * fh + fh * 0.75;
      d.push(`M${at(w, u0, v0)}L${at(w, u1, v0)}L${at(w, u1, v1)}L${at(w, u0, v1)}Z`);
    }
  return <path d={d.join("")} fill={glass ? "var(--sky)" : "var(--sky-deep)"} stroke="var(--pen)" strokeWidth={1.4} opacity={0.85} />;
}

/** 옥상 물탱크(부산 동네 지붕) */
function Tank({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 9} y={y - 16} width={18} height={16} rx={4} fill="var(--sky)" {...pen} strokeWidth={1.8} />
      <ellipse cx={x} cy={y - 16} rx={9} ry={3} fill="var(--porcelain)" {...pen} strokeWidth={1.6} />
    </g>
  );
}

/** 가장 긴 앞벽 1층 위에 간판(모모스커피는 코랄 차양까지) */
function Sign({ w, text, momos }: { w: Wall; text: string; momos: boolean }) {
  const mx = (w.ax + w.bx) / 2;
  const my = (w.ay + w.by) / 2;
  const wd = Math.min(Math.hypot(w.bx - w.ax, w.by - w.ay) * 0.9, text.length * 13 + 24);
  return (
    <g>
      {momos && <path d={`M${at(w, 0.1, 4)}L${at(w, 0.9, 4)}L${at(w, 0.9, 16)}L${at(w, 0.1, 16)}Z`} fill="var(--alt)" {...pen} strokeWidth={1.6} />}
      <rect x={mx - wd / 2} y={my - 44} width={wd} height={22} rx={5} fill={momos ? "var(--espresso)" : "var(--porcelain)"} {...pen} strokeWidth={1.8} />
      <text x={mx} y={my - 28} textAnchor="middle" fontSize={14} fontWeight={800} fill={momos ? "var(--porcelain)" : "var(--pen)"}>
        {text}
      </text>
    </g>
  );
}
