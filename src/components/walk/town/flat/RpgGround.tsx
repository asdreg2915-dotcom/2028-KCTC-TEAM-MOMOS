import { memo } from "react";
import type { Town } from "@/lib/walk/town";
import { nearRipples } from "../StrollGround";
import Bridge from "./Bridge";
import { poly, roadGroups, shore } from "../TownGround";

/** 귀여운 MMORPG 풍 외곽선: 화면 기준 굵기(확대해도 같음), 둥근 끝 */
export const pen = (w: number) => ({ stroke: "var(--pen)", strokeWidth: w, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, vectorEffect: "non-scaling-stroke" as const });

/** 바닥 무늬(지도 단위로 깔림): 잔디 풀잎 · 자갈 포장 · 모래 · 바다 반짝임 · 다리 널빤지 · 지붕 기와 */
function Patterns() {
  return (
    <defs>
      {/* 잔디: 바둑판 대신 큰 얼룩(밝고 어두운 풀밭) + 드문드문 작은 풀잎 */}
      <pattern id="rpg-grass" width={240} height={240} patternUnits="userSpaceOnUse">
        <rect width={240} height={240} fill="var(--lawn)" />
        <ellipse cx={60} cy={70} rx={70} ry={40} fill="var(--lawn-deep)" opacity={0.1} />
        <ellipse cx={190} cy={180} rx={60} ry={34} fill="var(--lawn-deep)" opacity={0.08} />
        <ellipse cx={170} cy={40} rx={44} ry={22} fill="var(--porcelain)" opacity={0.08} />
        <path d="M30 150l2-7 2 7M36 152l2-5 2 5M120 100l2-7 2 7M126 102l2-5 2 5M200 110l2-7 2 7M90 210l2-7 2 7M96 212l2-5 2 5M210 20l2-7 2 7" fill="none" stroke="var(--lawn-deep)" strokeWidth={2} strokeLinecap="round" opacity={0.55} />
      </pattern>
      {/* 길: 벽돌 대신 매끈한 흙돌 포장 + 드문 자갈 */}
      <pattern id="rpg-cobble" width={160} height={160} patternUnits="userSpaceOnUse">
        <rect width={160} height={160} fill="var(--pave)" />
        <ellipse cx={30} cy={40} rx={7} ry={5} fill="var(--stone)" opacity={0.7} />
        <ellipse cx={110} cy={24} rx={5} ry={4} fill="var(--sand)" opacity={0.9} />
        <ellipse cx={86} cy={110} rx={8} ry={5} fill="var(--stone)" opacity={0.6} />
        <ellipse cx={140} cy={136} rx={5} ry={3} fill="var(--sand)" opacity={0.9} />
        <ellipse cx={20} cy={130} rx={4} ry={3} fill="var(--stone)" opacity={0.7} />
      </pattern>
      <pattern id="rpg-sand" width={60} height={60} patternUnits="userSpaceOnUse">
        <rect width={60} height={60} fill="var(--sand)" />
        <circle cx={12} cy={14} r={2} fill="var(--rattan)" opacity={0.5} />
        <circle cx={42} cy={40} r={2} fill="var(--rattan)" opacity={0.5} />
      </pattern>
      {/* 바다: 넓은 타일에 잔물결 둘 · 반짝임 하나만(빽빽하지 않게) + 옅은 깊은 물 얼룩 */}
      <pattern id="rpg-sea" width={360} height={260} patternUnits="userSpaceOnUse">
        <rect width={360} height={260} fill="var(--sea)" />
        <ellipse cx={250} cy={180} rx={110} ry={50} fill="var(--sea-deep)" opacity={0.12} />
        <path d="M40 60q10-9 20 0t20 0M210 190q10-9 20 0t20 0" fill="none" stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round" opacity={0.55} />
        <path d="M300 50l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="var(--porcelain)" opacity={0.7} />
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
 * → 다리(물 위 구간만 널빤지 다리 `Bridge`, 땅 쪽은 그냥 길) → 지하철 1호선(땅속, 얇은 주황 점선). 실물 바다 · 해안선 · 길 · 다리 자리는 그대로.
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
  const lanes = town.roads.filter((r) => r.k === "foot").map((r) => poly(r.p)).join("");
  const bridges = town.roads.filter((r) => r.b);
  const route = town.stroll ? poly(town.stroll.route.flat()) : "";
  const near = nearRipples(town);
  const fill = (id: string, flat: string) => (far ? flat : `url(#${id})`);
  return (
    <g>
      <Patterns />
      <rect width={town.w} height={town.h} fill={fill("rpg-grass", "var(--lawn)")} />
      <path d={lawn} fill="var(--lawn-deep)" opacity={0.55} />
      <path d={pave} fill={fill("rpg-cobble", "var(--pave)")} stroke="var(--rattan)" strokeOpacity={0.35} strokeWidth={12} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* 물가: 모래사장(해안선을 굵게 그어 땅 쪽 절반만 보임) */}
        <path d={edge} stroke="var(--rattan)" strokeWidth={138} />
        <path d={edge} stroke={fill("rpg-sand", "var(--sand)")} strokeWidth={126} />
        {groups.map((g) => (
          <path key={`o${g.k}${g.w}`} d={g.d} stroke="var(--rattan)" strokeOpacity={0.35} strokeWidth={g.w + 12} />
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
      <path d={sea + islands} fill="none" stroke="var(--sea-deep)" strokeWidth={2} strokeOpacity={0.5} vectorEffect="non-scaling-stroke" />
      {!far && (
        <g fill="none" stroke="var(--porcelain)" strokeWidth={5} strokeLinecap="round" opacity={0.85}>
          <path className="ripple" d={wave + near.a} />
          <path className="ripple ripple-late" d={near.b} />
        </g>
      )}
      {bridges.map((r, i) => (
        <Bridge key={i} r={r} town={town} far={far} />
      ))}
      {town.metro && <path d={poly(town.metro)} fill="none" stroke="var(--tangerine)" strokeWidth={2.5} strokeDasharray="5 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </g>
  );
});
