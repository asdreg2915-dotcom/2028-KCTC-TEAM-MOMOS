import { bbox, bldgTall, type Town, type TownBldg } from "@/lib/walk/town";
import { shapeOf } from "./silhouette";

/** 정면 그림 건물이 화면에서 차지하는 상자(지붕 · 간판 자리까지): 탭 · 간판 겹침 검사용 */
export function frontBox(b: TownBldg, upm: number) {
  const [x0, , x1, y1] = bbox(b.p);
  const T = bldgTall(b, upm) * shapeOf(b).hk;
  return [x0, y1 - T - 40, x1, y1] as const;
}

/**
 * 간판을 달 건물 고르기(사용자 요청: 기본 확대에선 모모스 + 대표 장소만, 확대하거나 탭하면 나머지도).
 * 중요한 순서(모모스 → 대표 장소 → 탭한 건물 → 확대 시 대표 장소 2순위 → 가까운 가게)로 하나씩 놓고, 앞서 놓은 간판과 겹치면 숨김.
 */
export function pickSigns(t: Town, list: { b: TownBldg; bi: number }[], o: { close: boolean; tapped: number; cx: number; cy: number; near: number }) {
  const rank = ({ b, bi }: { b: TownBldg; bi: number }) => {
    if (b.k === "momos") return 0;
    if (b.lm === 1) return 1;
    if (bi === o.tapped) return 2;
    if (!o.close) return -1;
    if (b.lm === 2) return 3;
    const [x0, , x1, y1] = bbox(b.p);
    const d = Math.hypot((x0 + x1) / 2 - o.cx, y1 - o.cy);
    return d < o.near ? 4 + d / o.near : -1;
  };
  const want = list
    .filter(({ b, bi }) => b.s || (bi === o.tapped && b.n))
    .map((it) => ({ ...it, r: rank(it) }))
    .filter((it) => it.r >= 0)
    .sort((a, z) => a.r - z.r);
  const placed: number[][] = [];
  const out = new Set<number>();
  for (const { b, bi } of want) {
    const [x0, top, x1] = frontBox(b, t.upm);
    const cx = (x0 + x1) / 2;
    const w = [...(b.s ?? b.n ?? "")].reduce((a, c) => a + (/[가-힣]/.test(c) ? 14 : 8.5), 18);
    const box = [cx - w / 2, top - 60, cx + w / 2, top - 24];
    if (placed.some((p) => p[0] < box[2] && box[0] < p[2] && p[1] < box[3] && box[1] < p[3])) continue;
    placed.push(box);
    out.add(bi);
  }
  return out;
}

/** 탭한 자리의 건물(앞에 그려진 것 = 바닥선이 더 남쪽인 것 먼저) */
export function bldgAt(t: Town, x: number, y: number) {
  let hit = -1;
  let best = -Infinity;
  t.bldgs.forEach((b, i) => {
    const [x0, top, x1, y1] = frontBox(b, t.upm);
    if (x >= x0 && x <= x1 && y >= top && y <= y1 && y1 > best) [hit, best] = [i, y1];
  });
  return hit;
}
