import type { RefObject } from "react";
import { Bubble } from "../../live/Bubble";

/** 캐릭터 머리 위 이름표(+ 하는 말 · 한 번 누른 팀원의 안내)(MMORPG 관례): 'Lv.12 이름' — 화면에서 늘 같은 크기(부모가 매 프레임 자리 · 1/배율을 넣음) */
export function HeroTag({ at, name, level, line, hint }: { at: RefObject<HTMLDivElement | null>; name: string; level: number; line?: string | null; hint?: string }) {
  return (
    <div ref={at} className="pointer-events-none absolute top-0 left-0 origin-top-left will-change-transform">
      {line ? <Bubble key={line} text={line} /> : hint && <span className="bubble-in absolute bottom-7 left-0 -translate-x-1/2 rounded-full bg-alt px-3 py-1 text-cap font-bold whitespace-nowrap text-surface">{hint}</span>}
      <span className="absolute bottom-0 left-0 flex -translate-x-1/2 items-center gap-1 rounded-full bg-text/70 px-2 text-cap font-bold whitespace-nowrap text-surface">
        <span className="text-[var(--butter)]">Lv.{level}</span>
        {name}
      </span>
    </div>
  );
}
