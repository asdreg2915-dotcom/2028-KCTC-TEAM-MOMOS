import { memo } from "react";
import { bbox, type Town } from "@/lib/walk/town";
import { artHeight } from "./Landmarks";

/**
 * 지도 위 이름표(랜드마크 · 다리 · 역): 지도를 확대 · 축소해도 화면에서 같은 크기(--ls = 1 ÷ 배율, 화면이 매 프레임 넣음).
 * 모모스보다 튀지 않게 작고 옅은 알약, 모모스만 조금 진하게. 역은 작은 주황 동그라미 + 이름
 */
export const NameTags = memo(function NameTags({ town, z }: { town: Town; z: number }) {
  const mx = town.bldgs.find((b) => b.id === "momos")?.p[0] ?? 0;
  // 중요한 순서: 모모스 → 다리(영도대교 · 부산대교) → 랜드마크 건물 → 역
  const rank = (g: { main: boolean; st: boolean; bridge: boolean }) => (g.main ? 0 : g.bridge ? 1 : g.st ? 3 : 2);
  const tags = [
    ...town.bldgs.filter((b) => b.n).map((b) => {
      const [x0, , x1, base] = bbox(b.p);
      return { t: b.n as string, x: (x0 + x1) / 2, y: base - artHeight(b) - 14, below: base + 14, main: b.id === "momos", st: false, bridge: false };
    }),
    ...(town.marks ?? []).map((m) => ({ t: m.t, x: m.x, y: m.y, below: m.y + 40, main: false, st: !!m.st, bridge: !m.st })),
  ].sort((a, b) => rank(a) - rank(b));
  // 지금 배율에서 화면 위 상자가 겹치면 건물 아래로 옮겨 보고, 그래도 겹치면 뒤(덜 중요한) 이름을 숨김: rank 순서
  const shown: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const keep = tags.flatMap((g) => {
    const w = g.t.length * 13 + 18;
    // 모모스보다 한참 서쪽(남포 쪽) 이름은 멀리 볼 때 화면 왼쪽에 걸려 잘리지 않게 오른쪽으로 펼침
    const west = g.x < mx - 2000;
    for (const y of [g.y, g.below + 30 / z]) {
      const x0 = west ? g.x * z - 12 : g.x * z - w / 2;
      const r = { x0, x1: x0 + w, y0: y * z - 30, y1: y * z };
      if (shown.some((o) => r.x0 < o.x1 + 4 && r.x1 > o.x0 - 4 && r.y0 < o.y1 + 2 && r.y1 > o.y0 - 2)) continue;
      shown.push(r);
      return [{ ...g, y, west }];
    }
    return [];
  });
  return (
    <>
      {keep.map((g) => (
        <div key={g.t} className="absolute size-0 origin-top-left" style={{ left: g.x, top: g.y, scale: "var(--ls)" }}>
          {g.st && <span className="absolute -top-1.5 -left-1.5 size-3 rounded-full border-2 border-surface bg-[var(--tangerine)]" />}
          <span className={`absolute bottom-2 left-0 rounded-full ${g.west ? "-translate-x-3" : "-translate-x-1/2"} px-2 text-cap whitespace-nowrap ${g.main ? "bg-surface font-bold text-text" : "bg-surface/80 font-semibold text-sub"}`}>{g.t}</span>
        </div>
      ))}
    </>
  );
});
