import { memo } from "react";
import type { Town } from "@/lib/walk/town";
import { bollards, nearRipples } from "../StrollGround";
import { poly, roadGroups, shore } from "../TownGround";

/** 귀여운 MMORPG 풍 외곽선: 화면 기준 굵기(확대해도 같음), 둥근 끝 */
export const pen = (w: number) => ({ stroke: "var(--pen)", strokeWidth: w, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, vectorEffect: "non-scaling-stroke" as const });

/** 바닥 무늬(지도 단위로 깔림): 잔디 풀잎 · 자갈 포장 · 모래 · 바다 반짝임 · 다리 널빤지 · 지붕 기와 */
function Patterns() {
  return (
    <defs>
      <pattern id="rpg-grass" width={96} height={96} patternUnits="userSpaceOnUse">
        <rect width={96} height={96} fill="var(--lawn)" />
        <rect width={48} height={48} fill="var(--lawn-deep)" opacity={0.12} />
        <rect x={48} y={48} width={48} height={48} fill="var(--lawn-deep)" opacity={0.12} />
        <path d="M14 30l3-7 3 7M60 18l3-7 3 7M70 76l3-7 3 7M26 80l3-7 3 7" fill="none" stroke="var(--leaf)" strokeWidth={2.4} strokeLinecap="round" />
      </pattern>
      <pattern id="rpg-cobble" width={40} height={40} patternUnits="userSpaceOnUse">
        <rect width={40} height={40} fill="var(--pave)" />
        <path d="M2 4h16v12H2zM22 4h16v12H22zM12 22h16v12H12zM-8 22h16v12H-8zM32 22h16v12H32z" fill="var(--stone)" stroke="var(--sand)" strokeWidth={2} />
      </pattern>
      <pattern id="rpg-sand" width={60} height={60} patternUnits="userSpaceOnUse">
        <rect width={60} height={60} fill="var(--sand)" />
        <circle cx={12} cy={14} r={2} fill="var(--rattan)" opacity={0.5} />
        <circle cx={42} cy={40} r={2} fill="var(--rattan)" opacity={0.5} />
      </pattern>
      <pattern id="rpg-sea" width={160} height={120} patternUnits="userSpaceOnUse">
        <rect width={160} height={120} fill="var(--sea)" />
        <path d="M20 30q8-8 16 0t16 0M100 86q8-8 16 0t16 0" fill="none" stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        <path d="M120 20l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="var(--porcelain)" opacity={0.8} />
      </pattern>
      <pattern id="rpg-planks" width={24} height={24} patternUnits="userSpaceOnUse">
        <rect width={24} height={24} fill="var(--rattan)" />
        <path d="M0 0h24M12 0v24" stroke="var(--rattan-deep)" strokeWidth={3} />
      </pattern>
      <pattern id="rpg-tiles" width={28} height={18} patternUnits="userSpaceOnUse">
        <path d="M0 18q7-10 14 0q7-10 14 0" fill="none" stroke="var(--pen)" strokeWidth={2} opacity={0.28} />
      </pattern>
    </defs>
  );
}

/**
 * 귀여운 2D MMORPG 풍 바닥(사용자 요청: 컨셉 리셋): 잔디 들판 → 자갈 큰길 → 모래사장 물가 + 흙길 산책 코스 → 반짝이는 바다(하얀 거품 해안선)
 * → 널빤지 다리(난간) → 지하철 1호선(땅속, 얇은 주황 점선). 실물 바다 · 해안선 · 길 · 다리 자리는 그대로.
 * far = 멀리 볼 때 무늬 대신 단색(가볍게)
 */
export const RpgGround = memo(function RpgGround({ town, far }: { town: Town; far: boolean }) {
  const groups = roadGroups(town).filter((g) => g.k === "road" || g.k === "major");
  const { edge, wave } = shore(town);
  const sea = town.areas.filter((a) => a.k === "water").map((a) => `${poly(a.p)}Z`).join("");
  const lawn = town.areas.filter((a) => a.k === "lawn").map((a) => `${poly(a.p)}Z`).join("");
  const islands = town.areas.filter((a) => a.k === "land" && !a.pier).map((a) => `${poly(a.p)}Z`).join("");
  const piers = town.areas.filter((a) => a.pier).map((a) => `${poly(a.p)}Z`).join("");
  const pave = town.areas.filter((a) => a.k === "pave").map((a) => `${poly(a.p)}Z`).join("");
  const rivers = town.roads.filter((r) => r.k === "river");
  const lanes = town.roads.filter((r) => r.k === "foot" && !r.b).map((r) => poly(r.p)).join("");
  const bridges = town.roads.filter((r) => r.b);
  const route = town.stroll ? poly(town.stroll.route.flat()) : "";
  const near = nearRipples(town);
  const fill = (id: string, flat: string) => (far ? flat : `url(#${id})`);
  return (
    <g>
      <Patterns />
      <rect width={town.w} height={town.h} fill={fill("rpg-grass", "var(--lawn)")} />
      <path d={lawn} fill="var(--lawn-deep)" opacity={0.55} />
      <path d={pave} fill={fill("rpg-cobble", "var(--pave)")} stroke="var(--sand)" strokeWidth={10} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* 물가: 모래사장(해안선을 굵게 그어 땅 쪽 절반만 보임) */}
        <path d={edge} stroke="var(--rattan)" strokeWidth={138} />
        <path d={edge} stroke={fill("rpg-sand", "var(--sand)")} strokeWidth={126} />
        {groups.map((g) => (
          <path key={`o${g.k}${g.w}`} d={g.d} stroke="var(--sand)" strokeWidth={g.w + 10} />
        ))}
        {groups.map((g) => (
          <path key={`f${g.k}${g.w}`} d={g.d} stroke={fill("rpg-cobble", "var(--pave)")} strokeWidth={g.w} />
        ))}
        {/* 산책 코스 · 마을 오솔길 = 흙길(가장자리 진하게) */}
        <path d={route} stroke="var(--rattan)" strokeWidth={56} />
        <path d={route} stroke="var(--walk)" strokeWidth={46} />
        <path d={lanes} stroke="var(--rattan)" strokeWidth={42} />
        <path d={lanes} stroke="var(--walk)" strokeWidth={32} />
        {/* 천: 모래 둔치 → 물줄기 */}
        {rivers.map((r, i) => (
          <g key={i}>
            <path d={poly(r.p)} stroke="var(--rattan)" strokeWidth={r.w + 46} />
            <path d={poly(r.p)} stroke={fill("rpg-sand", "var(--sand)")} strokeWidth={r.w + 36} />
            <path d={poly(r.p)} stroke="var(--porcelain)" strokeWidth={r.w + 8} />
            <path d={poly(r.p)} stroke={fill("rpg-sea", "var(--sea)")} strokeWidth={r.w} />
          </g>
        ))}
      </g>
      <path d={sea} fill={fill("rpg-sea", "var(--sea)")} fillRule="evenodd" />
      <path d={islands} fill={fill("rpg-grass", "var(--lawn)")} />
      <path d={piers} fill={fill("rpg-planks", "var(--rattan)")} {...pen(1.4)} />
      {/* 하얀 거품 해안선 + 잔물결 */}
      <path d={edge} fill="none" stroke="var(--porcelain)" strokeWidth={10} strokeLinecap="round" opacity={0.9} />
      <path d={sea + islands} fill="none" {...pen(1.4)} />
      {!far && (
        <g fill="none" stroke="var(--porcelain)" strokeWidth={5} strokeLinecap="round" opacity={0.85}>
          <path className="ripple" d={wave + near.a} />
          <path className="ripple ripple-late" d={near.b} />
        </g>
      )}
      {!far && <path d={bollards(town)} stroke="var(--roast-dark)" strokeWidth={12} strokeLinecap="round" />}
      <g fill="none" strokeLinecap="butt" strokeLinejoin="round">
        {bridges.map((r, i) => (
          <g key={i}>
            <path d={poly(r.p)} stroke="var(--pen)" strokeWidth={r.w + 16} />
            <path d={poly(r.p)} stroke="var(--roast-medium)" strokeWidth={r.w + 10} />
            <path d={poly(r.p)} stroke={fill("rpg-planks", "var(--rattan)")} strokeWidth={r.w - 2} />
          </g>
        ))}
      </g>
      {town.metro && <path d={poly(town.metro)} fill="none" stroke="var(--tangerine)" strokeWidth={2.5} strokeDasharray="5 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </g>
  );
});
