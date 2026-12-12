import { memo, type RefObject, useState } from "react";
import type { Town, TownArea, TownRoad } from "@/lib/walk/town";
import { Defs } from "../Patterns";

export const AREA_FILL: Record<TownArea["k"], string> = {
  lawn: "var(--lawn)",
  forest: "var(--lawn-deep)",
  sand: "var(--sand)",
  water: "var(--sea)",
  pave: "var(--pave)",
  land: "var(--ivory)",
};
/** 길은 테두리 없이 면 색으로만: 찻길 = 밝은 회베이지, 골목 = 땅보다 살짝 진한 아이보리 */
const ROAD_FILL: Record<TownRoad["k"], string> = {
  major: "var(--road)",
  road: "var(--road)",
  foot: "var(--lane)",
  rail: "var(--metal-hi)",
  river: "var(--sea)",
};
const ORDER: TownRoad["k"][] = ["river", "rail", "foot", "road", "major"];

const poly = (p: number[]) => {
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
  return d;
};

/** 같은 종류 · 폭의 길은 한 path 로 묶음(그리는 요소 수를 줄여 폰에서도 가볍게) */
function roadGroups(t: Town) {
  const g = new Map<string, { k: TownRoad["k"]; w: number; d: string }>();
  for (const r of t.roads) {
    const key = `${r.k}:${r.w}`;
    const cur = g.get(key) ?? { k: r.k, w: r.w, d: "" };
    cur.d += poly(r.p);
    g.set(key, cur);
  }
  return [...g.values()].sort((a, z) => ORDER.indexOf(a.k) - ORDER.indexOf(z.k) || a.w - z.w);
}

/** 바둑판 한 칸(32m) */
const cellOf = (t: Town) => 32 * t.upm;

/** 찻길이 셋 이상 만나는 교차로마다 갈래 입구에 횡단보도 */
function crosswalks(t: Town) {
  const S = cellOf(t);
  const arms = new Map<string, { x: number; y: number; w: number; dirs: Set<string> }>();
  const add = (x: number, y: number, dir: string, w: number) => {
    const key = `${x},${y}`;
    const n = arms.get(key) ?? { x, y, w: 0, dirs: new Set() };
    n.dirs.add(dir);
    n.w = Math.max(n.w, w);
    arms.set(key, n);
  };
  for (const r of t.roads) {
    if (r.k !== "road" && r.k !== "major") continue;
    for (let i = 0; i + 3 < r.p.length; i += 2) {
      const [x0, y0, x1, y1] = [r.p[i], r.p[i + 1], r.p[i + 2], r.p[i + 3]];
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / S));
      const sx = Math.sign(x1 - x0);
      const sy = Math.sign(y1 - y0);
      for (let k = 0; k < n; k++) {
        const ax = x0 + ((x1 - x0) * k) / n;
        const ay = y0 + ((y1 - y0) * k) / n;
        add(ax, ay, `${sx},${sy}`, r.w);
        add(ax + (x1 - x0) / n, ay + (y1 - y0) / n, `${-sx},${-sy}`, r.w);
      }
    }
  }
  let d = "";
  for (const n of arms.values()) {
    if (n.dirs.size < 3) continue;
    for (const dir of n.dirs) {
      const [dx, dy] = dir.split(",").map(Number);
      const at = n.w / 2 + 16;
      const cx = n.x + dx * at;
      const cy = n.y + dy * at;
      // 줄무늬는 차가 가는 방향(갈래 방향)과 나란히, 길 폭을 가로질러 늘어섬
      for (let s = -n.w / 2 + 5; s <= n.w / 2 - 4; s += 9) d += dx ? `M${cx - 10} ${cy + s}h20` : `M${cx + s} ${cy - 10}v20`;
    }
  }
  return d;
}

/** 바다 · 물가: 물 칸이 땅 칸과 닿는 변에 난간, 물 칸 몇 곳에 짧은 물결 두 줄 */
function shore(t: Town) {
  const S = cellOf(t);
  const water = t.areas.filter((a) => a.k === "water").map((a) => {
    const xs = a.p.filter((_, i) => i % 2 === 0);
    const ys = a.p.filter((_, i) => i % 2 === 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  });
  const wet = (x: number, y: number) => x < 0 || y < 0 || x > t.w || y > t.h || water.some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3]);
  const off = 14;
  let rail = "";
  let wave = "";
  for (const [x0, y0, x1, y1] of water) {
    for (let x = x0; x < x1; x += S) {
      if (!wet(x + S / 2, y0 - S / 2)) rail += `M${x} ${y0 + off}h${S}`;
      if (!wet(x + S / 2, y1 + S / 2)) rail += `M${x} ${y1 - off}h${S}`;
      for (let y = y0; y < y1; y += S) {
        if (((x / S) * 7 + (y / S) * 13) % 5 !== 0) continue;
        const wx = x + S * 0.3;
        const wy = y + S * 0.45;
        wave += `M${wx} ${wy}q12 -10 24 0t24 0M${wx + 18} ${wy + 22}q12 -10 24 0t24 0`;
      }
    }
    for (let y = y0; y < y1; y += S) {
      if (!wet(x0 - S / 2, y + S / 2)) rail += `M${x0 + off} ${y}v${S}`;
      if (!wet(x1 + S / 2, y + S / 2)) rail += `M${x1 - off} ${y}v${S}`;
    }
  }
  return { rail, wave };
}

/** 바닥: 땅(아이보리) → 잔디 · 숲 · 모래 · 물 → 길(테두리 없이 면만) → 횡단보도 · 물가 난간 · 물결 */
export const TownGround = memo(function TownGround({ town }: { town: Town }) {
  const groups = roadGroups(town);
  const kinds = [...new Set(town.areas.map((a) => a.k))];
  const zebra = crosswalks(town);
  const { rail, wave } = shore(town);
  return (
    <g>
      <Defs />
      <rect width={town.w} height={town.h} fill="var(--ivory)" />
      {kinds.map((k) => (
        <path key={k} d={town.areas.filter((a) => a.k === k).map((a) => `${poly(a.p)}Z`).join("")} fill={AREA_FILL[k]} />
      ))}
      <path d={wave} fill="none" stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {groups.map((g) => (
          <path key={`f${g.k}${g.w}`} d={g.d} stroke={ROAD_FILL[g.k]} strokeWidth={g.w} />
        ))}
        {groups.map((g) => g.k === "major" && <path key={`c${g.w}`} d={g.d} stroke="var(--porcelain)" strokeWidth={3} strokeDasharray="18 16" />)}
        {groups.map((g) => g.k === "rail" && <path key={`r${g.w}`} d={g.d} stroke="var(--metal)" strokeWidth={g.w * 0.8} strokeDasharray="3 9" />)}
        <path d={zebra} stroke="var(--porcelain)" strokeWidth={5} strokeLinecap="butt" />
      </g>
      {/* 난간: 위 가로대 + 짧은 기둥 */}
      <clipPath id="tg-water">
        <path d={town.areas.filter((a) => a.k === "water").map((a) => `${poly(a.p)}Z`).join("")} />
      </clipPath>
      <g fill="none" stroke="var(--pen)" strokeLinecap="round" opacity={0.45} clipPath="url(#tg-water)">
        <path d={rail} strokeWidth={2.4} />
        <path d={rail} strokeWidth={6} strokeDasharray="1 27" />
      </g>
    </g>
  );
});

/**
 * '전체 지도' 버튼(오른쪽 아래): 누르면 지도 전체를 크게 띄우고 내 위치 점(점은 화면이 매 프레임 옮김),
 * 다시 누르면 닫힘. 작은 미니맵을 늘 띄우면 건물을 가리고 읽기도 어려워서.
 */
export const TownMiniMap = memo(function TownMiniMap({ town, dot }: { town: Town; dot: RefObject<SVGCircleElement | null> }) {
  const [open, setOpen] = useState(false);
  const r = Math.max(town.w, town.h) / 50;
  const groups = roadGroups(town).filter((g) => g.k !== "foot");
  return (
    <div className="absolute inset-0 flex items-end justify-end p-3 pointer-events-none" onPointerDown={(e) => e.stopPropagation()}>
      {open && (
        <button type="button" className="pointer-events-auto absolute inset-3 flex items-center justify-center rounded-card bg-surface/90" aria-label="전체 지도 닫기" onClick={() => setOpen(false)}>
          <svg viewBox={`0 0 ${town.w} ${town.h}`} className="block max-h-full max-w-full rounded-mark" aria-hidden>
            <rect width={town.w} height={town.h} fill="var(--ivory)" />
            {town.areas.map((a, i) => (
              <path key={i} d={`${poly(a.p)}Z`} fill={AREA_FILL[a.k]} />
            ))}
            {groups.map((g) => (
              <path key={`${g.k}${g.w}`} d={g.d} fill="none" stroke="var(--asphalt)" strokeWidth={g.w * 1.5} />
            ))}
            <path d={town.bldgs.map((b) => `${poly(b.p)}Z`).join("")} fill="var(--charcoal)" opacity={0.45} />
            <circle ref={dot} cx={town.start[0]} cy={town.start[1]} r={r} fill="var(--alt)" stroke="var(--porcelain)" strokeWidth={r / 3} />
          </svg>
        </button>
      )}
      {!open && (
        <button type="button" className="pointer-events-auto h-11 rounded-full bg-surface/90 px-4 text-cap font-semibold whitespace-nowrap" onClick={() => setOpen(true)}>
          전체 지도
        </button>
      )}
    </div>
  );
});

/** 화면 한 줄 출처(ODbL: OpenStreetMap contributors 는 늘 그대로) */
export const credit = (src: string) => src.replace("Overture Maps", "Overture").replace("국토교통부 브이월드", "브이월드(국토부)");
