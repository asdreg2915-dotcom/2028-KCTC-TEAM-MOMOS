import { memo } from "react";
import { type Town, type TownRoad, wet } from "@/lib/walk/town";

/** 다리 끝을 물가 땅 위로 이만큼 더 걸침(교대) · 물 위인지 재는 간격 */
const ABUT = 22;
const STEP = 8;

/** 다리 길 한 줄에서 물 위 구간만 [ax, ay, bx, by] 로(양 끝은 땅으로 조금 더). 땅 위 구간은 그냥 길로 그려짐 */
export function spansOf(t: Town, r: TownRoad): number[][] {
  const out: number[][] = [];
  for (let j = 0; j + 3 < r.p.length; j += 2) {
    const [x0, y0, x1, y1] = [r.p[j], r.p[j + 1], r.p[j + 2], r.p[j + 3]];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) continue;
    let start = -1;
    for (let s = 0; s <= len + STEP; s += STEP) {
      const u = Math.min(s, len);
      const w = s <= len && wet(t, x0 + ((x1 - x0) * u) / len, y0 + ((y1 - y0) * u) / len);
      if (w && start < 0) start = u;
      if (!w && start >= 0) {
        const [a, b] = [Math.max(0, start - ABUT), Math.min(len, u + ABUT)];
        out.push([x0 + ((x1 - x0) * a) / len, y0 + ((y1 - y0) * a) / len, x0 + ((x1 - x0) * b) / len, y0 + ((y1 - y0) * b) / len]);
        start = -1;
      }
    }
  }
  // 물가를 스치며 잘게 끊긴 조각은 잇고(틈 60 안), 그래도 짧은 조각(물 위 40 미만)은 그냥 길로 둠 → 다리 덩어리가 덕지덕지 붙지 않게
  const merged: number[][] = [];
  for (const s of out) {
    const m = merged.at(-1);
    if (m && Math.hypot(s[0] - m[2], s[1] - m[3]) < 60) [m[2], m[3]] = [s[2], s[3]];
    else merged.push([...s]);
  }
  return merged.filter(([ax, ay, bx, by]) => Math.hypot(bx - ax, by - ay) >= 40 + ABUT * 2);
}

/**
 * 물 위 다리 한 칸(귀여운 MMORPG 풍): 물에 비친 그림자 → 널빤지 바닥(다리 방향에 직각으로 판자 줄) → 양쪽 나무 난간 + 기둥.
 * 띠(stroke) 대신 사각형 면으로 그려 iOS 에서도 무늬가 비지 않음
 */
export default memo(function Bridge({ r, town, far }: { r: TownRoad; town: Town; far: boolean }) {
  const half = r.w / 2 + 6;
  return (
    <g>
      {spansOf(town, r).map(([ax, ay, bx, by], i) => {
        const len = Math.hypot(bx - ax, by - ay);
        const [ux, uy] = [(bx - ax) / len, (by - ay) / len];
        const [nx, ny] = [-uy * half, ux * half];
        const deck = `M${ax + nx} ${ay + ny}L${bx + nx} ${by + ny}L${bx - nx} ${by - ny}L${ax - nx} ${ay - ny}Z`;
        const rail = (k: number) => `M${ax + nx * k} ${ay + ny * k}L${bx + nx * k} ${by + ny * k}`;
        let planks = "";
        let posts = "";
        if (!far) {
          for (let s = 14; s < len - 6; s += 18) planks += `M${ax + ux * s + nx * 0.86} ${ay + uy * s + ny * 0.86}L${ax + ux * s - nx * 0.86} ${ay + uy * s - ny * 0.86}`;
          // 기둥은 양 끝 + 긴 다리만 약 120 단위마다(점이 촘촘히 박혀 지저분하지 않게)
          const n = Math.max(1, Math.round(len / 120));
          for (let q = 0; q <= n; q++) for (const k of [0.92, -0.92]) posts += `M${ax + ux * ((len * q) / n) + nx * k} ${ay + uy * ((len * q) / n) + ny * k}h.1`;
        }
        return (
          <g key={i}>
            <path d={deck} fill="var(--pen)" opacity={0.12} transform="translate(6 10)" />
            <path d={deck} fill="var(--rattan)" />
            {!far && <path d={planks} stroke="var(--rattan-deep)" strokeWidth={1.6} opacity={0.45} />}
            <path d={rail(0.92) + rail(-0.92)} stroke="var(--roast-medium)" strokeWidth={5} strokeLinecap="round" />
            {!far && <path d={posts} stroke="var(--roast-medium)" strokeWidth={10} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
});
