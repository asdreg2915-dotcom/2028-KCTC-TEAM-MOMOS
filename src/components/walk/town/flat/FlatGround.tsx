import { memo } from "react";
import type { Town } from "@/lib/walk/town";
import { bollards, nearRipples } from "../StrollGround";
import { poly, roadGroups, shore } from "../TownGround";

/** 선 굵기는 화면 기준(확대해도 그대로): 해안선 · 길 테두리는 캐릭터 외곽선보다 얇게 */
const hair = { vectorEffect: "non-scaling-stroke" as const, stroke: "var(--pen)", strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/**
 * 영도 2D 납작한 바닥(사용자 요청: 단색 면 + 선명한 얇은 외곽선, 수채화 · 흐림 · 그림자 없음):
 * 땅 → 공원 → 물가 산책로(실제 해안선을 따라, 다리에서 모모스 옆 물가로) · 걷는 길 → 바다(얇은 해안선 + 천천히 움직이는 잔물결)
 * → 큰길(면 + 얇은 테두리, 골목은 그리지 않아 여백) → 다리(난간 테두리) → 지하철 1호선(땅속이라 얇은 주황 점선만)
 */
export const FlatGround = memo(function FlatGround({ town }: { town: Town }) {
  const groups = roadGroups(town).filter((g) => g.k === "road" || g.k === "major");
  const { edge, wave } = shore(town);
  const water = town.areas.filter((a) => a.k === "water");
  const lawn = town.areas.filter((a) => a.k === "lawn");
  const islands = town.areas.filter((a) => a.k === "land");
  const bridges = town.roads.filter((r) => r.b);
  const route = town.stroll ? poly(town.stroll.route.flat()) : "";
  const sea = water.map((a) => `${poly(a.p)}Z`).join("");
  const near = nearRipples(town);
  return (
    <g>
      <rect width={town.w} height={town.h} fill="var(--ivory)" />
      <path d={lawn.map((a) => `${poly(a.p)}Z`).join("")} fill="var(--lawn)" {...hair} strokeWidth={0.6} strokeOpacity={0.5} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {groups.map((g) => (
          <path key={`o${g.k}${g.w}`} d={g.d} stroke="var(--pen)" strokeOpacity={0.5} strokeWidth={g.w + 3} />
        ))}
        {groups.map((g) => (
          <path key={`f${g.k}${g.w}`} d={g.d} stroke="var(--road)" strokeWidth={g.w} />
        ))}
        {/* 물가 산책로: 해안선을 굵게 그어 땅 쪽 절반만 보이게(물이 위를 덮음) */}
        <path d={edge} stroke="var(--walk)" strokeWidth={110} />
        <path d={route} stroke="var(--walk)" strokeWidth={46} />
      </g>
      <path d={sea} fill="var(--sea)" fillRule="evenodd" {...hair} strokeWidth={0.9} />
      <path d={islands.map((a) => `${poly(a.p)}Z`).join("")} fill="var(--ivory)" {...hair} strokeWidth={0.9} />
      <g fill="none" stroke="var(--porcelain)" strokeWidth={5} strokeLinecap="round" opacity={0.85}>
        <path className="ripple" d={wave + near.a} />
        <path className="ripple ripple-late" d={near.b} />
      </g>
      {/* 부두 가장자리 계류 기둥(띄엄띄엄) */}
      <path d={bollards(town)} stroke="var(--charcoal)" strokeWidth={11} strokeLinecap="round" />
      <g fill="none" strokeLinecap="butt">
        {bridges.map((r, i) => (
          <g key={i}>
            <path d={poly(r.p)} stroke="var(--pen)" strokeWidth={r.w + 10} />
            <path d={poly(r.p)} stroke="var(--porcelain)" strokeWidth={r.w + 6} />
            <path d={poly(r.p)} stroke="var(--road)" strokeWidth={r.w - 4} />
          </g>
        ))}
      </g>
      {town.metro && <path d={poly(town.metro)} fill="none" stroke="var(--tangerine)" strokeWidth={2} strokeDasharray="5 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </g>
  );
});
