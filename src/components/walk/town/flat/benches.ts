import type { Town } from "@/lib/walk/town";

/** 앉을 수 있는 벤치: 코스 벤치 + 길가 · 물가 벤치. look = 앉으면 카메라가 보여 주는 곳(벤치 위쪽) */
export type Bench = { x: number; y: number; look: [number, number] };
export const benchesOf = (t: Town): Bench[] => [
  ...(t.stroll ? [t.stroll.bench] : []),
  ...t.props.filter((q) => q.k === "bench").map((q) => ({ x: q.x, y: q.y, look: [q.x, q.y - 400] as [number, number] })),
];

/** 이만큼 가까우면 '잠깐 앉기' · 한 자리의 옆 간격(둘까지 나란히) */
const [NEAR, SIDE] = [90, 30];
export function benchBy(list: Bench[], x: number, y: number): Bench | null {
  let best: Bench | null = null;
  let bd = NEAR;
  for (const q of list) {
    const d = Math.hypot(q.x - x, q.y - y);
    if (d < bd) [bd, best] = [d, q];
  }
  return best;
}
/** 빈 쪽 자리(왼쪽 먼저, 누가 앉아 있으면 오른쪽). 벤치 바로 앞줄이라 등받이가 캐릭터 뒤로 감 */
export function seatOf(q: Bench, others: Iterable<{ x: number; y: number }>) {
  const taken = [...others].some((o) => Math.hypot(o.x - (q.x - SIDE), o.y - q.y) < 24);
  return { x: q.x + (taken ? SIDE : -SIDE), y: q.y + 1 };
}
