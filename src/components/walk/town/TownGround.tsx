import { memo, type RefObject, useState } from "react";
import type { Town, TownArea, TownRoad } from "@/lib/walk/town";
import Icon from "@/components/Icon";
import { Defs } from "../Patterns";

export const AREA_FILL: Record<TownArea["k"], string> = {
  lawn: "var(--lawn)",
  forest: "var(--lawn-deep)",
  sand: "var(--sand)",
  water: "var(--sea)",
  pave: "var(--walk)",
  land: "var(--ivory)",
  deck: "var(--rattan)",
};
/**
 * 길은 테두리 없이 면 색으로만(사용자 요청: 격자보다 산책길이 먼저 보이게): 찻길 = 땅에 가까운 옅은 회색,
 * 캐릭터가 걷는 길(찻길 양옆 보도 · 골목 · 가게 앞 보도 · 쉼터) = 따뜻한 보도 색 하나로 이어짐
 */
const ROAD_FILL: Record<TownRoad["k"], string> = {
  major: "var(--road)",
  road: "var(--road)",
  foot: "var(--walk)",
  rail: "var(--metal-hi)",
  river: "var(--sea)",
};
const ORDER: TownRoad["k"][] = ["river", "rail", "foot", "road", "major"];

export const poly = (p: number[]) => {
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
  return d;
};

/** 같은 종류 · 폭의 길은 한 path 로 묶음(그리는 요소 수를 줄여 폰에서도 가볍게) */
export function roadGroups(t: Town) {
  const g = new Map<string, { k: TownRoad["k"]; w: number; d: string; a?: 1 }>();
  for (const r of t.roads) {
    const key = `${r.k}:${r.w}:${r.a ?? 0}`;
    const cur = g.get(key) ?? { k: r.k, w: r.w, d: "", ...(r.a ? { a: r.a } : {}) };
    cur.d += poly(r.p);
    g.set(key, cur);
  }
  return [...g.values()].sort((a, z) => ORDER.indexOf(a.k) - ORDER.indexOf(z.k) || (z.a ?? 0) - (a.a ?? 0) || a.w - z.w);
}

/** 찻길 한쪽 보도 폭(그림 단위, 6 = 1m). 건물 쪽은 건물 아래로 들어가 보이지 않음 */
const SIDEWALK = 16;

/** 바둑판 한 칸(32m) */
const cellOf = (t: Town) => 32 * t.upm;

/** 큰길(major)이 낀 교차로(셋 이상 만남)에만 횡단보도 — 모든 교차로에 그리면 흰 줄무늬가 반복돼 길보다 눈에 띔 */
function crosswalks(t: Town) {
  const S = cellOf(t);
  const arms = new Map<string, { x: number; y: number; w: number; dirs: Set<string>; big: boolean }>();
  const add = (x: number, y: number, dir: string, w: number, big: boolean) => {
    const key = `${x},${y}`;
    const n = arms.get(key) ?? { x, y, w: 0, dirs: new Set(), big: false };
    n.dirs.add(dir);
    n.w = Math.max(n.w, w);
    n.big ||= big;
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
        add(ax, ay, `${sx},${sy}`, r.w, r.k === "major");
        add(ax + (x1 - x0) / n, ay + (y1 - y0) / n, `${-sx},${-sy}`, r.w, r.k === "major");
      }
    }
  }
  let d = "";
  for (const n of arms.values()) {
    if (n.dirs.size < 3 || !n.big) continue;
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

/**
 * 바다 · 물가(실제 해안선): 지도 가장자리가 아닌 물 테두리를 따라 부두 띠(콘크리트) + 난간, 물 안쪽 몇 곳에 짧은 물결 두 줄.
 * 영도 봉래동 물양장(간이부두) 같은 항구 동네를 '낮은 난간 선'으로만 표현
 */
export function shore(t: Town) {
  const S = cellOf(t);
  const water = t.areas.filter((a) => a.k === "water");
  const out = (x: number, y: number) => x <= 2 || y <= 2 || x >= t.w - 2 || y >= t.h - 2;
  let edge = "";
  for (const a of water) {
    const p = a.p;
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length;
      const [x0, y0, x1, y1] = [p[i], p[i + 1], p[j], p[j + 1]];
      const side = (x0 <= 2 && x1 <= 2) || (y0 <= 2 && y1 <= 2) || (x0 >= t.w - 2 && x1 >= t.w - 2) || (y0 >= t.h - 2 && y1 >= t.h - 2);
      // 물 면끼리 맞닿은 안쪽 변(예전 칸 방식 지도)은 빼고, 한쪽이 땅인 변만
      const len = Math.hypot(x1 - x0, y1 - y0) || 1;
      const [nx, ny] = [((y1 - y0) / len) * 6, (-(x1 - x0) / len) * 6];
      const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2];
      const wetSide = [1, -1].map((k) => water.some((w) => inPoly(w.p, mx + nx * k, my + ny * k)));
      if (side || (wetSide[0] && wetSide[1]) || (out(x0, y0) && out(x1, y1))) continue;
      // 난간은 물 쪽으로 조금 들여서(길 가운데에 겹치지 않게)
      const k = wetSide[0] ? 5 : -5;
      edge += `M${x0 + nx * k} ${y0 + ny * k}L${x1 + nx * k} ${y1 + ny * k}`;
    }
  }
  let wave = "";
  for (let y = S / 2; y < t.h; y += S)
    for (let x = S / 2; x < t.w; x += S) {
      if (((x / S) * 7 + (y / S) * 13) % 5 > 0.5) continue;
      if (!water.some((a) => inPoly(a.p, x, y) && inPoly(a.p, x, y + S * 0.4) && inPoly(a.p, x + S * 0.5, y))) continue;
      wave += `M${x} ${y}q12 -10 24 0t24 0M${x + 18} ${y + 22}q12 -10 24 0t24 0`;
    }
  return { edge, wave };
}

export const inPoly = (p: number[], x: number, y: number) => {
  let c = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    if (p[i + 1] > y !== p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) c = !c;
  }
  return c;
};

/** 바닥: 땅(아이보리) → 잔디 · 숲 · 모래 · 물 → 길(테두리 없이 면만) → 횡단보도 · 물가 난간 · 물결 */
export const TownGround = memo(function TownGround({ town }: { town: Town }) {
  const groups = roadGroups(town);
  const kinds = [...new Set(town.areas.map((a) => a.k))];
  const zebra = crosswalks(town);
  const { edge, wave } = shore(town);
  const bridges = town.roads.filter((r) => r.b && r.k !== "foot");
  const water = town.areas.filter((a) => a.k === "water");
  const rest = town.areas.filter((a) => a.k !== "water");
  const restKinds = kinds.filter((k) => k !== "water" && k !== "land");
  const islands = town.areas.filter((a) => a.k === "land");
  return (
    <g>
      <Defs />
      <rect width={town.w} height={town.h} fill="var(--ivory)" />
      {restKinds.map((k) => (
        <path key={k} d={rest.filter((a) => a.k === k).map((a) => `${poly(a.p)}Z`).join("")} fill={AREA_FILL[k]} />
      ))}
      {/* 부두 띠: 물 테두리를 굵게 그어 땅 쪽 절반만 보이게(물이 위에 덮임) */}
      <path d={edge} fill="none" stroke="var(--lane)" strokeWidth={84} strokeLinejoin="round" />
      <path d={water.map((a) => `${poly(a.p)}Z`).join("")} fill="var(--sea)" fillRule="evenodd" />
      <path d={islands.map((a) => `${poly(a.p)}Z`).join("")} fill="var(--ivory)" />
      <path d={wave} fill="none" stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* 강가: 실제 물길 양옆 둔치(잔디) — 온천천처럼 강 따라 걷는 길이 있는 동네 */}
        {groups.map((g) => g.k === "river" && <path key={`k${g.w}`} d={g.d} stroke="var(--lawn)" strokeWidth={g.w + 44} />)}
        {groups.map((g) => g.k === "river" && <path key={`kw${g.w}`} d={g.d} stroke="var(--walk)" strokeWidth={g.w + 16} />)}
        {/* 찻길 양옆 보도(걷는 길 색) → 연석(흰 선) → 찻길 */}
        {groups.map((g) => (g.k === "road" || g.k === "major") && <path key={`s${g.k}${g.w}`} d={g.d} stroke="var(--walk)" strokeWidth={g.w + SIDEWALK * 2} />)}
        {groups.map((g) => (g.k === "road" || g.k === "major") && <path key={`e${g.k}${g.w}`} d={g.d} stroke="var(--porcelain)" strokeWidth={g.w + 4} />)}
        {groups.map((g) => g.k !== "rail" && (
          <path key={`f${g.k}${g.w}${g.a ?? 0}`} d={g.d} stroke={g.a ? "var(--lane)" : ROAD_FILL[g.k]} strokeWidth={g.a ? g.w * 0.8 : g.w} />
        ))}
        {groups.map((g) => g.k === "major" && <path key={`c${g.w}`} d={g.d} stroke="var(--porcelain)" strokeWidth={2} strokeDasharray="14 22" />)}
        <path d={zebra} stroke="var(--porcelain)" strokeWidth={5} strokeLinecap="butt" />
        {/* 다리: 바깥 난간(펜 선) → 상판 */}
        {bridges.map((r, i) => (
          <g key={`b${i}`}>
            <path d={poly(r.p)} stroke="var(--pen)" strokeWidth={r.w + 14} strokeOpacity={0.55} />
            <path d={poly(r.p)} stroke="var(--porcelain)" strokeWidth={r.w + 8} />
            <path d={poly(r.p)} stroke="var(--road)" strokeWidth={r.w} />
          </g>
        ))}
      </g>
      {/* 철도(실제 자료에 있는 지상 구간만): 가는 두 줄 선로 + 침목, 땅 위에 깔리는 정도로만 */}
      <g fill="none" strokeLinecap="butt" strokeLinejoin="round">
        {groups.map((g) => g.k === "rail" && <path key={`rt${g.w}`} d={g.d} stroke="var(--metal)" strokeWidth={14} strokeDasharray="3 9" opacity={0.6} />)}
        {groups.map((g) => g.k === "rail" && <path key={`rr${g.w}`} d={g.d} stroke="var(--metal)" strokeWidth={9} opacity={0.75} />)}
        {groups.map((g) => g.k === "rail" && <path key={`ri${g.w}`} d={g.d} stroke="var(--ivory)" strokeWidth={5} />)}
      </g>
      {/* 물가 난간: 가로대 + 짧은 기둥 */}
      <g fill="none" stroke="var(--pen)" strokeLinecap="round" opacity={0.45}>
        <path d={edge} strokeWidth={2.4} />
        <path d={edge} strokeWidth={6} strokeDasharray="1 27" />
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
    <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-end p-3" onPointerDown={(e) => e.stopPropagation()}>
      {open && (
        <button type="button" className="pointer-events-auto absolute inset-3 flex items-center justify-center rounded-card bg-surface/90" aria-label="전체 지도 닫기" onClick={() => setOpen(false)}>
          <svg viewBox={`0 0 ${town.w} ${town.h}`} className={`${town.style ? "soft-map " : ""}block max-h-full max-w-full rounded-mark`} aria-hidden>
            <rect width={town.w} height={town.h} fill={town.style ? "var(--lawn)" : "var(--ivory)"} />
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
        <button type="button" className="pointer-events-auto flex size-11 items-center justify-center rounded-full bg-surface/80 text-sub" aria-label="전체 지도" onClick={() => setOpen(true)}>
          <Icon name="map" className="size-5" />
        </button>
      )}
    </div>
  );
});

/** 화면 한 줄 출처(ODbL: OpenStreetMap contributors 는 늘 그대로) */
export const credit = (src: string) => src.replace("Overture Maps", "Overture").replace("국토교통부 브이월드", "브이월드(국토부)");
