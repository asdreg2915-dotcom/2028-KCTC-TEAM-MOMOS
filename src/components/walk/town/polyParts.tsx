import { pen } from "./frontParts";

export type Wall = { ax: number; ay: number; bx: number; by: number };
/** 벽 위의 점: u = 벽 길이 비율(0~1), v = 바닥에서 올라간 높이 */
export const at = (w: Wall, u: number, v: number) => `${w.ax + (w.bx - w.ax) * u} ${w.ay + (w.by - w.ay) * u - v}`;
const thin = { stroke: "var(--pen)", strokeWidth: 1.4, strokeLinejoin: "round" as const };

/** 층마다 창(벽 길이 4m 마다 하나, 한 벽에 최대 6열) */
export function Windows({ w, T, floors, upm, glass }: { w: Wall; T: number; floors: number; upm: number; glass: boolean }) {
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
export function Tank({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 9} y={y - 16} width={18} height={16} rx={4} fill="var(--sky)" {...pen} strokeWidth={1.8} />
      <ellipse cx={x} cy={y - 16} rx={9} ry={3} fill="var(--porcelain)" {...pen} strokeWidth={1.6} />
    </g>
  );
}

/** 가장 긴 앞벽 1층 위에 간판(모모스커피는 코랄 차양까지) */
export function Sign({ w, text, momos }: { w: Wall; text: string; momos: boolean }) {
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

/** 아파트 발코니 띠(층마다 벽을 따라 가는 선) + 꼭대기 색 띠 */
export function Bands({ w, T, floors, band }: { w: Wall; T: number; floors: number; band: string }) {
  const fh = (T - 8) / floors;
  const d = Array.from({ length: floors - 1 }, (_, r) => `M${at(w, 0, 6 + (r + 1) * fh)}L${at(w, 1, 6 + (r + 1) * fh)}`).join("");
  return (
    <g>
      <path d={d} fill="none" {...thin} opacity={0.6} />
      <path d={`M${at(w, 0, T - 8)}L${at(w, 1, T - 8)}L${at(w, 1, T)}L${at(w, 0, T)}Z`} fill={band} {...thin} />
    </g>
  );
}

/** 고층 유리벽 세로 창살 */
export function Mullions({ w, T, upm }: { w: Wall; T: number; upm: number }) {
  const n = Math.max(1, Math.min(10, Math.floor(Math.hypot(w.bx - w.ax, w.by - w.ay) / (3 * upm))));
  const d = Array.from({ length: n - 1 }, (_, i) => `M${at(w, (i + 1) / n, 0)}L${at(w, (i + 1) / n, T)}`).join("");
  return <path d={d} fill="none" stroke="var(--pen)" strokeWidth={1.2} opacity={0.45} />;
}

/** 1층 차양(상가) */
export function WallAwning({ w, color }: { w: Wall; color: string }) {
  return (
    <g>
      <path d={`M${at(w, 0.06, 2)}L${at(w, 0.94, 2)}L${at(w, 0.94, 18)}L${at(w, 0.06, 18)}Z`} fill="var(--sky)" {...thin} />
      <path d={`M${at(w, 0.02, 18)}L${at(w, 0.98, 18)}L${at(w, 0.98, 28)}L${at(w, 0.02, 28)}Z`} fill={color} {...thin} />
      <path d={`M${at(w, 0.02, 18)}L${at(w, 0.98, 18)}L${at(w, 0.98, 28)}L${at(w, 0.02, 28)}Z`} fill="url(#wp-stripe)" opacity={0.5} />
    </g>
  );
}

/** 창고 · 공장 셔터 문 */
export function Roller({ w, T }: { w: Wall; T: number }) {
  const h = Math.min(32, T - 6);
  const d = `M${at(w, 0.25, 0)}L${at(w, 0.75, 0)}L${at(w, 0.75, h)}L${at(w, 0.25, h)}Z`;
  return (
    <g>
      <path d={d} fill="var(--stone)" {...thin} />
      <path d={d} fill="url(#wp-shutter)" />
    </g>
  );
}

/** 지붕 위 꾸밈: 박공 용마루 · 공장 톱니 줄 + 굴뚝 · 교회 첨탑 · 학교 깃발 · 고층 안테나 · 옥상 계단실 */
export function RoofTop({ k, cx, cy, r }: { k: string; cx: number; cy: number; r: number }) {
  if (k === "house") return <path d={`M${cx - r * 0.6} ${cy}h${r * 1.2}`} {...pen} />;
  if (k === "factory")
    return (
      <g>
        <path d={[-0.5, -0.17, 0.17, 0.5].map((u) => `M${cx - r * 0.6} ${cy + u * r}l${r * 0.25} -10v10`).join("") + [-0.5, -0.17, 0.17, 0.5].map((u) => `M${cx - r * 0.1} ${cy + u * r}l${r * 0.25} -10v10`).join("")} fill="none" {...pen} strokeWidth={1.8} />
        <rect x={cx + r * 0.45} y={cy - 50} width={12} height={50} fill="var(--porcelain)" {...pen} />
        <path d={`M${cx + r * 0.45} ${cy - 40}h12M${cx + r * 0.45} ${cy - 28}h12`} {...pen} stroke="var(--alt)" strokeWidth={5} />
      </g>
    );
  if (k === "church")
    return (
      <g>
        <path d={`M${cx - 12} ${cy}L${cx} ${cy - 40}L${cx + 12} ${cy}Z`} fill="var(--navy)" {...pen} />
        <path d={`M${cx} ${cy - 40}v-16M${cx - 6} ${cy - 50}h12`} fill="none" {...pen} strokeWidth={3} />
      </g>
    );
  if (k === "civic")
    return (
      <g>
        <path d={`M${cx} ${cy}v-36`} fill="none" {...pen} />
        <path d={`M${cx} ${cy - 36}h18l-4 6l4 6h-18Z`} fill="var(--alt)" {...thin} />
      </g>
    );
  if (k === "tower")
    return (
      <g>
        <path d={`M${cx} ${cy}v-26`} fill="none" {...pen} />
        <circle cx={cx} cy={cy - 28} r={3} fill="var(--alt)" {...thin} />
      </g>
    );
  if (k === "apt") return <rect x={cx - 14} y={cy - 14} width={28} height={14} fill="var(--stone)" {...pen} />;
  return null;
}
