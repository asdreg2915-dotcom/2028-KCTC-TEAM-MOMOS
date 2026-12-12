import { memo, type RefObject } from "react";
import type { Town, TownArea, TownRoad } from "@/lib/walk/town";
import { Defs } from "../Patterns";

export const AREA_FILL: Record<TownArea["k"], string> = {
  lawn: "var(--lawn)",
  forest: "var(--lawn-deep)",
  sand: "var(--sand)",
  water: "var(--sea)",
  pave: "var(--pave)",
  land: "var(--ground)",
};
const ROAD_FILL: Record<TownRoad["k"], string> = {
  major: "var(--asphalt)",
  road: "var(--asphalt)",
  foot: "var(--pave)",
  rail: "var(--metal-hi)",
  river: "var(--sea)",
};
const ORDER: TownRoad["k"][] = ["river", "rail", "foot", "road", "major"];

const poly = (p: number[]) => {
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
  return d;
};
const lineD = (p: number[]) => poly(p);

/** 같은 종류 · 폭의 길은 한 path 로 묶음(그리는 요소 수를 줄여 폰에서도 가볍게) */
function roadGroups(t: Town) {
  const g = new Map<string, { k: TownRoad["k"]; w: number; d: string }>();
  for (const r of t.roads) {
    const key = `${r.k}:${r.w}`;
    const cur = g.get(key) ?? { k: r.k, w: r.w, d: "" };
    cur.d += lineD(r.p);
    g.set(key, cur);
  }
  return [...g.values()].sort((a, z) => ORDER.indexOf(a.k) - ORDER.indexOf(z.k) || a.w - z.w);
}

/** 바닥: 땅 → 잔디 · 숲 · 모래 · 물 · 포장 → 길(테두리 먼저, 그다음 속, 큰길 가운데 점선, 철길 침목) */
export const TownGround = memo(function TownGround({ town }: { town: Town }) {
  const groups = roadGroups(town);
  const kinds = [...new Set(town.areas.map((a) => a.k))];
  return (
    <g>
      <Defs />
      <rect width={town.w} height={town.h} fill="var(--ground)" />
      {kinds.map((k) => (
        <path key={k} d={town.areas.filter((a) => a.k === k).map((a) => `${poly(a.p)}Z`).join("")} fill={AREA_FILL[k]} stroke="var(--pen)" strokeWidth={k === "water" ? 3 : 1.6} strokeOpacity={0.5} />
      ))}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {groups.map((g) => g.k !== "river" && <path key={`o${g.k}${g.w}`} d={g.d} stroke="var(--pen)" strokeWidth={g.w + 5} strokeOpacity={0.55} />)}
        {groups.map((g) => (
          <path key={`f${g.k}${g.w}`} d={g.d} stroke={ROAD_FILL[g.k]} strokeWidth={g.w} />
        ))}
        {groups.map((g) => g.k === "major" && <path key={`c${g.w}`} d={g.d} stroke="var(--porcelain)" strokeWidth={3} strokeDasharray="18 16" />)}
        {groups.map((g) => g.k === "rail" && <path key={`r${g.w}`} d={g.d} stroke="var(--metal)" strokeWidth={g.w * 0.8} strokeDasharray="3 9" />)}
      </g>
    </g>
  );
});

/** 오른쪽 아래 작은 전체 지도: 바닥 · 길 · 건물 + 내 위치 점(점은 화면이 매 프레임 옮김) */
export const TownMiniMap = memo(function TownMiniMap({ town, dot }: { town: Town; dot: RefObject<SVGCircleElement | null> }) {
  const r = Math.max(town.w, town.h) / 40;
  const groups = roadGroups(town).filter((g) => g.k !== "foot");
  return (
    <div className={`pointer-events-none absolute right-3 bottom-10 ${town.h > town.w * 1.5 ? "w-10" : "w-16"} overflow-hidden rounded-mark border-2 border-surface bg-surface`} aria-hidden>
      <svg viewBox={`0 0 ${town.w} ${town.h}`} className="block w-full">
        <rect width={town.w} height={town.h} fill="var(--ground)" />
        {town.areas.map((a, i) => (
          <path key={i} d={`${poly(a.p)}Z`} fill={AREA_FILL[a.k]} />
        ))}
        {groups.map((g) => (
          <path key={`${g.k}${g.w}`} d={g.d} fill="none" stroke={ROAD_FILL[g.k]} strokeWidth={g.w * 1.5} />
        ))}
        <path d={town.bldgs.map((b) => `${poly(b.p)}Z`).join("")} fill="var(--charcoal)" opacity={0.45} />
        <circle ref={dot} cx={town.start[0]} cy={town.start[1]} r={r} fill="var(--alt)" stroke="var(--porcelain)" strokeWidth={r / 3} />
      </svg>
    </div>
  );
});

/** 화면 한 줄 출처(ODbL: OpenStreetMap contributors 는 늘 그대로) */
export const credit = (src: string) => src.replace("Overture Maps", "Overture").replace("국토교통부 브이월드", "브이월드(국토부)");
