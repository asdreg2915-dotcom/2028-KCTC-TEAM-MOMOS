import { type RefObject, useEffect, useState } from "react";
import { bbox, type Town } from "@/lib/walk/town";

/** 캐릭터 머리 위 이름표(MMORPG 관례): 'Lv.12 이름' — 화면에서 늘 같은 크기(부모가 매 프레임 자리 · 1/배율을 넣음) */
export function HeroTag({ at, name, level }: { at: RefObject<HTMLDivElement | null>; name: string; level: number }) {
  return (
    <div ref={at} className="pointer-events-none absolute top-0 left-0 origin-top-left" aria-hidden>
      <span className="absolute bottom-0 left-0 flex -translate-x-1/2 items-center gap-1 rounded-full bg-text/70 px-2 text-cap font-bold whitespace-nowrap text-surface">
        <span className="text-[var(--butter)]">Lv.{level}</span>
        {name}
      </span>
    </div>
  );
}

export type Zone = { t: string; x: number; y: number };

/** 들어서면 이름이 뜨는 구역: 모모스 · 랜드마크 건물 · 다리(실제 자료 이름만) */
export function zonesOf(town: Town): Zone[] {
  return [
    ...town.bldgs.filter((b) => b.n).map((b) => {
      const [x0, y0, x1, y1] = bbox(b.p);
      return { t: b.n as string, x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
    }),
    ...(town.marks ?? []).filter((m) => !m.st).map((m) => ({ t: m.t, x: m.x, y: m.y })),
  ];
}

/** 지금 자리에서 가장 가까운 구역(반경 안일 때만) */
export const zoneAt = (zones: Zone[], x: number, y: number, r: number) => {
  let best: Zone | null = null;
  let bd = r;
  for (const z of zones) {
    const d = Math.hypot(z.x - x, z.y - y);
    if (d < bd) [bd, best] = [d, z];
  }
  return best?.t ?? null;
};

/** 구역 이름 띠(MMORPG 의 지역 이름처럼 들어설 때 잠깐 떴다 사라짐, 누를 것 없음) */
export function ZoneBanner({ zone, region }: { zone: string | null; region: string }) {
  const [shown, setShown] = useState<{ t: string; k: number } | null>(null);
  useEffect(() => {
    if (!zone) return;
    const k = Date.now();
    const show = setTimeout(() => setShown({ t: zone, k }), 400);
    const hide = setTimeout(() => setShown((s) => (s?.k === k ? null : s)), 4800);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [zone]);
  if (!shown) return null;
  return (
    <div key={shown.k} className="fx-rise pointer-events-none absolute inset-x-0 top-16 flex flex-col items-center" role="status">
      <span className="text-cap font-bold text-surface">— {region} —</span>
      <span className="rounded-full bg-text/70 px-4 py-1 text-lead font-bold whitespace-nowrap text-surface">{shown.t}</span>
    </div>
  );
}
