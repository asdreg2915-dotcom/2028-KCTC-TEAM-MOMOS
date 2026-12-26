import { memo } from "react";
import { line, open } from "@/components/shelf/MascotParts";
import { type Stroll, shoreSegs } from "@/lib/walk/stroll";
import type { Town } from "@/lib/walk/town";
import { Defs } from "../Patterns";
import { AREA_FILL, inPoly, poly, roadGroups, shore } from "./TownGround";

/** 물가 산책로 폭(그림 단위, 물에 덮이는 쪽을 빼면 절반쯤 = 약 12m) */
const PROMENADE = 150;

/** 부두 가장자리 계류 기둥(땅 쪽, 일정하지 않게 띄엄띄엄): 빈 물가 산책로에 걸음의 박자를 줌 */
export function bollards(t: Town) {
  const water = t.areas.filter((a) => a.k === "water");
  let d = "";
  for (const [x0, y0, x1, y1] of shoreSegs(t)) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) continue;
    const [nx, ny] = [(y1 - y0) / len, -(x1 - x0) / len];
    for (let s = 50; s < len - 20; s += 170 + ((s * 7) % 60)) {
      const [px, py] = [x0 + ((x1 - x0) * s) / len, y0 + ((y1 - y0) * s) / len];
      const k = water.some((a) => inPoly(a.p, px + nx * 20, py + ny * 20)) ? -1 : 1;
      const [bx, by] = [px + nx * k * 20, py + ny * k * 20];
      if (!water.some((a) => inPoly(a.p, bx, by))) d += `M${bx} ${by}h0`;
    }
  }
  return d;
}

/** 해안을 따라 물 쪽으로 조금 떨어진 잔물결(물가에서 보이는 거리) */
export function nearRipples(t: Town) {
  const water = t.areas.filter((a) => a.k === "water");
  const wet = (x: number, y: number) => water.some((a) => inPoly(a.p, x, y));
  let a = "";
  let b = "";
  let n = 0;
  for (const [x0, y0, x1, y1] of shoreSegs(t)) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) continue;
    const [nx, ny] = [(y1 - y0) / len, -(x1 - x0) / len];
    for (let s = 70; s < len; s += 150) {
      const [px, py] = [x0 + ((x1 - x0) * s) / len, y0 + ((y1 - y0) * s) / len];
      const k = wet(px + nx * 20, py + ny * 20) ? 1 : -1;
      for (const d of [60, 130]) {
        const [x, y] = [px + nx * k * (d + (n % 3) * 14), py + ny * k * (d + (n % 3) * 14)];
        if (!wet(x, y) || !wet(x + 48, y)) continue;
        const w = `M${x} ${y}l12 -8l12 8l12 -8l12 8`;
        if (n++ % 2) a += w;
        else b += w;
      }
    }
  }
  return { a, b };
}

/**
 * 2D 산책 바닥(산책 코스가 있는 장소만): 실제 해안선을 따라 넓은 물가 산책로 → 바다(잔물결이 천천히 움직임) → 낮은 난간.
 * 찻길은 옅은 띠로만(보도 · 연석 · 중앙선 · 횡단보도 없이), 만들어 넣은 뒷골목은 그리지 않음, 코스 길잡이는 걷는 길로.
 */
export const StrollGround = memo(function StrollGround({ town, stroll }: { town: Town; stroll: Stroll }) {
  const groups = roadGroups(town);
  const { edge, wave } = shore(town);
  const ripple = nearRipples(town);
  const water = town.areas.filter((a) => a.k === "water");
  const rest = town.areas.filter((a) => a.k !== "water" && a.k !== "land");
  const kinds = [...new Set(rest.map((a) => a.k))];
  const islands = town.areas.filter((a) => a.k === "land");
  const bridges = town.roads.filter((r) => r.b && r.k !== "foot");
  const route = poly(stroll.route.flat());
  return (
    <g>
      <Defs />
      <rect width={town.w} height={town.h} fill="var(--ivory)" />
      {kinds.map((k) => (
        <path key={k} d={rest.filter((a) => a.k === k).map((a) => `${poly(a.p)}Z`).join("")} fill={AREA_FILL[k]} />
      ))}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {groups.map((g) => (g.k === "road" || g.k === "major") && <path key={`r${g.k}${g.w}`} d={g.d} stroke="var(--lane)" strokeWidth={g.w * 0.7} opacity={0.7} />)}
        {groups.map((g) => g.k === "foot" && !g.a && <path key={`f${g.w}`} d={g.d} stroke="var(--walk)" strokeWidth={g.w} />)}
        {groups.map((g) => g.k === "river" && <path key={`k${g.w}`} d={g.d} stroke="var(--walk)" strokeWidth={g.w + 40} />)}
        <path d={route} stroke="var(--walk)" strokeWidth={44} />
        {/* 물가 산책로(땅 쪽 절반만 보임) + 부두 끝 콘크리트 띠 */}
        <path d={edge} stroke="var(--walk)" strokeWidth={PROMENADE} />
        <path d={edge} stroke="var(--lane)" strokeWidth={26} />
      </g>
      <path d={water.map((a) => `${poly(a.p)}Z`).join("")} fill="var(--sea)" fillRule="evenodd" />
      {groups.map((g) => g.k === "river" && <path key={`w${g.w}`} d={g.d} fill="none" stroke="var(--sea)" strokeWidth={g.w} strokeLinecap="round" />)}
      <path d={islands.map((a) => `${poly(a.p)}Z`).join("")} fill="var(--ivory)" />
      <g fill="none" stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round">
        <path className="ripple" d={wave + ripple.a} opacity={0.8} />
        <path className="ripple ripple-late" d={ripple.b} opacity={0.8} />
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {bridges.map((r, i) => (
          <g key={`b${i}`}>
            <path d={poly(r.p)} stroke="var(--pen)" strokeWidth={r.w + 14} strokeOpacity={0.55} />
            <path d={poly(r.p)} stroke="var(--porcelain)" strokeWidth={r.w + 8} />
            <path d={poly(r.p)} stroke="var(--road)" strokeWidth={r.w} />
          </g>
        ))}
        {groups.map((g) => g.k === "rail" && <path key={`rr${g.w}`} d={g.d} stroke="var(--metal)" strokeWidth={9} opacity={0.75} />)}
      </g>
      <path d={bollards(town)} stroke="var(--charcoal)" strokeWidth={11} strokeLinecap="round" opacity={0.7} />
      <g fill="none" stroke="var(--pen)" strokeLinecap="round" opacity={0.45}>
        <path d={edge} strokeWidth={2.4} />
        <path d={edge} strokeWidth={6} strokeDasharray="1 27" />
      </g>
    </g>
  );
});

/** 물을 보는 벤치(뒤에서 본 모습: 앉으면 등받이가 캐릭터 허리를 가림). 연출용 소품이라 이름 없음 */
export function BackBench({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 46} y={y - 30} width={92} height={10} rx={3} fill="var(--rattan)" {...line} />
      <path d={`M${x - 38} ${y - 20}v22M${x + 38} ${y - 20}v22`} {...open} strokeWidth={4} />
      <rect x={x - 50} y={y - 44} width={100} height={11} rx={4} fill="var(--rattan-deep)" {...line} />
      <rect x={x - 50} y={y - 28} width={100} height={11} rx={4} fill="var(--rattan-deep)" {...line} />
    </g>
  );
}

/** 탭한 목적지: 땅 위 작은 고리(천천히 숨쉬듯) */
/**
 * 누른 목적지 표시(2D 온라인 게임의 '이동 표시' 관례): 누르는 순간 고리가 한 번 퍼지고,
 * 그 자리에 숨 쉬는 고리 + 위에서 콕 찍는 화살표. 새 목적지마다 key 를 바꿔 다시 퍼짐
 */
export function DestRing({ x, y }: { x: number; y: number }) {
  return (
    <g fill="none" stroke="var(--alt)" strokeLinecap="round" strokeLinejoin="round">
      <ellipse className="dest-burst" cx={x} cy={y} rx={22} ry={11} strokeWidth={3} />
      <ellipse className="dest-ring" cx={x} cy={y} rx={22} ry={11} strokeWidth={4} />
      <path className="dest-arrow" d={`M${x - 9} ${y - 34}l9 10l9 -10`} strokeWidth={5} />
    </g>
  );
}
