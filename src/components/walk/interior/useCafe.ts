"use client";

import { useEffect, useState } from "react";
import type { CafeDrink } from "@/lib/walk/cafeMenu";
import type { CafeState } from "./cafe";

/** 바리스타가 잔을 내밀고 건네기까지 · '맛있게 드세요' 말풍선이 떠 있는 시간 */
const HAND_MS = 1400;
const THANKS_MS = 2400;

/**
 * 커피 바 주문 흐름. order → brewing(음료마다 추출 시간) → ready(바리스타가 잔을 내밂) → 커피 바 앞이면 건네받음(served, 진동) → idle.
 * served = 건네받은 횟수(받으면 캐릭터가 앞을 봄), held = 지금 손에 든 음료(산책하는 동안 계속 들고 다님, 새로 주문하면 바뀜)
 */
export function useCafe(atBar: boolean) {
  const [cafe, setCafe] = useState<CafeState>({ phase: "idle" });
  const [held, setHeld] = useState<CafeDrink | null>(null);
  const [served, setServed] = useState(0);
  useEffect(() => {
    const { phase, drink } = cafe;
    if (!drink || phase === "idle") return;
    if (phase === "ready" && !atBar) return;
    const next = () => {
      if (phase === "brewing") setCafe({ phase: "ready", drink });
      else if (phase === "ready") {
        setHeld(drink);
        setServed((n) => n + 1);
        setCafe({ phase: "served", drink });
        navigator.vibrate?.(30);
      } else setCafe({ phase: "idle", drink });
    };
    const id = setTimeout(next, phase === "brewing" ? drink.ms : phase === "ready" ? HAND_MS : THANKS_MS);
    return () => clearTimeout(id);
  }, [cafe, atBar]);
  const order = (drink: CafeDrink) => setCafe({ phase: "brewing", drink });
  return { cafe, held, served, order, busy: cafe.phase === "brewing" || cafe.phase === "ready" };
}
