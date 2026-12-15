"use client";

import { useEffect, useState } from "react";
import type { CafeDrink } from "@/lib/walk/cafeMenu";

/**
 * 장면 바뀜(2D 온라인 게임에서 문 · 포털을 지날 때의 관례): 캐릭터 둘레로 화면이 동그랗게 닫혔다가
 * 새 장소에서 다시 열림(0.95초, 닫힌 순간에 장소를 바꿈 — 부모가 380ms 뒤 바꿈). n 이 바뀔 때마다 다시 그림
 */
export function Warp({ n }: { n: number }) {
  if (!n) return null;
  return <div key={n} className="warp pointer-events-none fixed inset-0 z-40 bg-text" aria-hidden />;
}
export const WARP_SWAP_MS = 380;

/**
 * 받은 물건 알림(게임의 '아이템 획득' 관례): 화면 아래쪽 가운데에 톡 튀어 오르고 위로 사라짐(2.6초).
 * 부모가 받을 때마다 key 를 바꿔 다시 띄움
 */
export function ItemGet({ drink }: { drink: CafeDrink }) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setOn(false), 2600);
    return () => clearTimeout(id);
  }, []);
  if (!on) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-20 flex justify-center" role="status">
      <div className="item-get flex items-center gap-3 rounded-full border-2 border-text bg-surface py-2 pr-5 pl-2">
        <span className="relative flex size-9 items-center justify-center rounded-full bg-[var(--butter)]" aria-hidden>
          <span className="size-4 rounded-full border-2 border-text" style={{ background: drink.color }} />
          <span className="item-spark absolute -top-1 -right-1 text-cap text-alt">✦</span>
        </span>
        <span className="flex flex-col">
          <span className="text-cap font-bold text-alt">받았어요</span>
          <span className="text-body font-bold whitespace-nowrap">{drink.name}</span>
        </span>
      </div>
    </div>
  );
}

/** 매장 잔을 탁자에 내려놓고 마시는 중: 잔(음료 색 = --drink) + 김이 모락모락(지도 좌표, 지도와 같이 커짐) */
export function TableCup({ x, y, demi }: { x: number; y: number; demi: boolean }) {
  return (
    <svg className="pointer-events-none absolute" style={{ left: x - 16, top: y - 40 }} width={32} height={44} viewBox="0 0 32 44" aria-hidden>
      <path className="talk-cursor" d="M12 14c-3-4 3-6 0-10M20 14c-3-4 3-6 0-10" fill="none" stroke="var(--porcelain)" strokeWidth={2} strokeLinecap="round" />
      {demi ? (
        <g stroke="var(--text)" strokeWidth={1.6}>
          <ellipse cx={16} cy={40} rx={14} ry={3.5} fill="var(--porcelain)" />
          <path d="M7 24h18l-2 14c-4 2-10 2-14 0Z" fill="var(--porcelain)" />
          <ellipse cx={16} cy={24} rx={9} ry={2.5} fill="var(--drink, var(--espresso))" />
        </g>
      ) : (
        <g stroke="var(--text)" strokeWidth={1.6}>
          <path d="M6 16h20l-3 26c-4 2-10 2-14 0Z" fill="var(--sky)" fillOpacity={0.5} />
          <path d="M7.2 26h17.6l-1.8 16c-4 2-10 2-14 0Z" fill="var(--drink, var(--espresso))" stroke="none" />
        </g>
      )}
    </svg>
  );
}
