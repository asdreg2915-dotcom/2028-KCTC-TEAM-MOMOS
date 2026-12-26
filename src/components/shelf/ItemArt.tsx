"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { parseItem } from "@/lib/lost";
import type { Look } from "@/lib/shelf/look.ts";
import { Glasses, Hair, Hat, Hold, line, Neck, Outfit } from "./MascotParts";

/** 소품만 크게 보이게 자른 칸 (마스코트 200×200 좌표계) */
const CROP = { hat: "30 0 140 110", hair: "40 20 120 90", glasses: "55 95 90 55", neck: "50 130 100 70", outfit: "25 125 150 75", hold: "135 75 65 105" } as const;

type K<T extends keyof Look> = NonNullable<Look[T]>;

/** 꾸미기 소품 하나의 그림 (캐릭터 없이). 목록에 없는 것은 꾸미기 상자 */
export default function ItemArt({ item, className }: { item: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  const svg = useRef<SVGSVGElement>(null);
  // 소품마다 크기 · 자리가 달라 그려진 그림에 딱 맞춰 자름(CROP 은 재기 전 첫 그림)
  useLayoutEffect(() => {
    const g = svg.current?.querySelector("g");
    const b = g?.getBBox();
    if (b?.width) svg.current?.setAttribute("viewBox", `${b.x - 5} ${b.y - 5} ${b.width + 10} ${b.height + 10}`);
  }, [item]);
  const p = parseItem(item);
  if (!p)
    return (
      <svg viewBox="0 0 60 60" className={className} aria-hidden>
        <path d="M8 24h44v28H8Z" fill="var(--ribbon-coral)" {...line} />
        <path d="M5 16h50v10H5Z" fill="var(--butter)" {...line} />
        <path d="M30 16v36M30 16c-14-2-14-14-4-10 4 2 4 10 4 10s0-8 4-10c10-4 10 8-4 10" fill="none" {...line} />
      </svg>
    );
  return (
    <svg ref={svg} viewBox={CROP[p.slot]} className={className} aria-hidden>
      <clipPath id={`${id}c`}>
        <rect x={34} y={120} width={132} height={78} rx={24} />
      </clipPath>
      <g>
      {p.slot === "hat" && <Hat kind={p.kind as K<"hat">} />}
      {p.slot === "hair" && <Hair kind={p.kind as K<"hair">} />}
      {p.slot === "glasses" && <Glasses kind={p.kind as K<"glasses">} />}
      {p.slot === "neck" && <Neck kind={p.kind as K<"neck">} clip={`url(#${id}c)`} />}
      {p.slot === "outfit" && <Outfit kind={p.kind as K<"outfit">} clip={`url(#${id}c)`} />}
      {p.slot === "hold" && <Hold kind={p.kind as K<"hold">} skin="var(--roast-medium)" />}
      </g>
    </svg>
  );
}
