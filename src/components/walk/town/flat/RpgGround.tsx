import { memo } from "react";
import type { Town } from "@/lib/walk/town";
import { nearRipples } from "../StrollGround";
import { poly, roadGroups, shore } from "../TownGround";
import Bridge from "./Bridge";
import { ink } from "./wonk";

/** 찻길 한쪽 보도 폭 */
const SIDE = 18;

/** 바닥 무늬(지도 단위로 깔림, 모두 짧은 직선): 풀잎 · 돌바닥 · 앞마당 판돌 · 바다 물결 */
function Patterns() {
  return (
    <defs>
      <pattern id="rpg-grass" width={320} height={280} patternUnits="userSpaceOnUse">
        <rect width={320} height={280} fill="var(--lawn)" />
        <path d="M40 90l-4-11M46 90v-14M52 90l4-11M210 60l-4-11M216 60v-14M222 60l4-11M130 220l-4-11M136 220v-14M142 220l4-11M280 190l-4-11M286 190v-14" fill="none" stroke="var(--lawn-deep)" strokeWidth={3} />
      </pattern>
      <pattern id="rpg-cobble" width={84} height={56} patternUnits="userSpaceOnUse">
        <rect width={84} height={56} fill="var(--cobble)" />
        <path d="M0 14h84M0 42h84M22 14v28M64 14v28M42 0v14M42 42v14" fill="none" stroke="var(--cobble-deep)" strokeWidth={2} opacity={0.55} />
      </pattern>
      <pattern id="rpg-pave" width={360} height={240} patternUnits="userSpaceOnUse">
        <rect width={360} height={240} fill="var(--ivory-deep)" />
        <path d="M40 50h54v20h-52ZM230 24h46v18h-48ZM150 150h58v20h-55ZM300 196h44v18h-46Z" fill="var(--cobble)" opacity={0.6} />
      </pattern>
      <pattern id="rpg-sea" width={420} height={300} patternUnits="userSpaceOnUse">
        <rect width={420} height={300} fill="var(--sea)" />
        <path d="M50 70l14-9 14 9 14-9 14 9M260 210l14-9 14 9 14-9 14 9" fill="none" stroke="var(--porcelain)" strokeWidth={5} opacity={0.75} />
      </pattern>
    </defs>
  );
}

/**
 * 산책 2D 바닥(사용자와 정한 마감): 길마다 재질이 다르고, 만나는 자리는 넓은 길이 위를 덮어 이음새 · 끊김이 없음.
 * 잔디 → 오솔길(흙) · 골목(돌) → 앞마당(판돌) → 큰길(보도 → 흰 연석 → 아스팔트 → 중앙 점선 · 횡단보도) → 바다 + 안벽(데크가 있는 곳) 또는 모래 물가 → 나무 데크 → 다리.
 * far = 멀리 볼 때 무늬 대신 단색(가볍게)
 */
export const RpgGround = memo(function RpgGround({ town, far }: { town: Town; far: boolean }) {
  const groups = roadGroups(town).filter((g) => g.k === "road" || g.k === "major");
  const { edge } = shore(town);
  const area = (k: string) => town.areas.filter((a) => a.k === k && !a.pier).map((a) => `${poly(a.p)}Z`).join("");
  const [sea, lawn, islands, pave, deck] = ["water", "lawn", "land", "pave", "deck"].map(area);
  const piers = town.areas.filter((a) => a.pier).map((a) => `${poly(a.p)}Z`).join("");
  const rivers = town.roads.filter((r) => r.k === "river");
  const feet = town.roads.filter((r) => r.k === "foot");
  const [dirt, stone] = [feet.filter((r) => !r.s), feet.filter((r) => r.s)];
  const near = nearRipples(town);
  const fill = (id: string, flat: string) => (far ? flat : `url(#${id})`);
  const grass = fill("rpg-grass", "var(--lawn)");
  return (
    <g>
      <Patterns />
      <rect width={town.w} height={town.h} fill={grass} />
      <path d={lawn} fill="var(--lawn-deep)" opacity={0.4} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="miter">
        {!deck && <path d={edge} stroke="var(--curb)" strokeWidth={132} />}
        {!deck && <path d={edge} stroke="var(--sand)" strokeWidth={120} />}
        {dirt.map((r, i) => <path key={`d${i}`} d={poly(r.p)} stroke="var(--rattan)" strokeOpacity={0.6} strokeWidth={r.w + 10} />)}
        {dirt.map((r, i) => <path key={`e${i}`} d={poly(r.p)} stroke="var(--walk)" strokeWidth={r.w} />)}
        {stone.map((r, i) => <path key={`s${i}`} d={poly(r.p)} stroke="var(--cobble-deep)" strokeWidth={r.w + 10} />)}
        {stone.map((r, i) => <path key={`t${i}`} d={poly(r.p)} stroke={fill("rpg-cobble", "var(--cobble)")} strokeWidth={r.w} />)}
      </g>
      <path d={pave} fill={fill("rpg-pave", "var(--ivory-deep)")} stroke="var(--curb)" strokeWidth={12} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="miter">
        {groups.map((g) => <path key={`o${g.k}${g.w}`} d={g.d} stroke="var(--curb)" strokeWidth={g.w + SIDE * 2 + 8} />)}
        {groups.map((g) => <path key={`w${g.k}${g.w}`} d={g.d} stroke="var(--ivory-deep)" strokeWidth={g.w + SIDE * 2} />)}
        {groups.map((g) => <path key={`c${g.k}${g.w}`} d={g.d} stroke="var(--porcelain)" strokeWidth={g.w + 6} />)}
        {groups.map((g) => <path key={`f${g.k}${g.w}`} d={g.d} stroke="var(--asphalt)" strokeWidth={g.w - 2} />)}
      </g>
      {!far && groups.filter((g) => g.k === "major").map((g) => <path key={`m${g.w}`} d={g.d} fill="none" stroke="var(--butter)" strokeWidth={5} strokeDasharray="36 34" />)}
      {(town.zebra ?? []).map(([x, y]) => (
        <path key={`${x}`} d={Array.from({ length: 6 }, (_, i) => `M${x - 34} ${y - 47 + i * 18.6}h68`).join("")} stroke="var(--porcelain)" strokeWidth={10} />
      ))}
      <g fill="none" strokeLinecap="round" strokeLinejoin="miter">
        {rivers.map((r, i) => (
          <g key={i}>
            <path d={poly(r.p)} stroke="var(--curb)" strokeWidth={r.w + 46} />
            <path d={poly(r.p)} stroke="var(--sand)" strokeWidth={r.w + 36} />
            <path d={poly(r.p)} stroke={fill("rpg-sea", "var(--sea)")} strokeWidth={r.w} />
          </g>
        ))}
      </g>
      {/* 안벽: 물 테두리를 굵게 그어 땅 쪽 절반만 보임 */}
      {deck && <path d={sea} fill="none" stroke="var(--quay)" strokeWidth={90} strokeLinejoin="miter" />}
      <path d={sea} fill={fill("rpg-sea", "var(--sea)")} fillRule="evenodd" />
      <path d={islands} fill={grass} />
      {deck ? <path d={sea} fill="none" {...ink(2)} /> : <path d={sea} fill="none" stroke="var(--porcelain)" strokeWidth={9} strokeLinejoin="miter" />}
      <path d={deck + piers} fill="var(--rattan)" {...ink(2)} />
      {!far && <path d={town.areas.filter((a) => a.k === "deck").map((a) => planks(a.p)).join("")} stroke="var(--rattan-deep)" strokeWidth={3} opacity={0.55} />}
      {!far && (
        <g fill="none" stroke="var(--porcelain)" strokeWidth={5} opacity={0.7}>
          <path className="ripple" d={near.a} />
          <path className="ripple ripple-late" d={near.b} />
        </g>
      )}
      {town.roads.filter((r) => r.b).map((r, i) => <Bridge key={i} r={r} town={town} far={far} />)}
      {town.metro && <path d={poly(town.metro)} fill="none" stroke="var(--tangerine)" strokeWidth={2.5} strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />}
    </g>
  );
});

/** 데크 널빤지 금: 앞뒤 가장자리 점이 짝을 이루는 띠(앞 절반 = 물 쪽, 뒤 절반 = 땅 쪽 거꾸로)를 가로질러 40단위마다 살짝 기울여 */
function planks(p: number[]) {
  const n = p.length / 4;
  let d = "";
  for (let i = 1; i < n; i++) {
    const [ax, ay, bx, by] = [p[i * 2 - 2], p[i * 2 - 1], p[i * 2], p[i * 2 + 1]];
    const deep = p[p.length - 1 - (i - 1) * 2] - ay;
    for (let x = ax + 20; x < bx; x += 40) {
      const y = ay + ((by - ay) * (x - ax)) / (bx - ax);
      d += `M${x} ${y + 3}l${5} ${deep - 8}`;
    }
  }
  return d;
}
