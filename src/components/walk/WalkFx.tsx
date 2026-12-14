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
