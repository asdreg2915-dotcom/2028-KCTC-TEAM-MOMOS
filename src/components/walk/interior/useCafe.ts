"use client";

import { useEffect, useState } from "react";
import type { CafeDrink } from "@/lib/walk/cafeMenu";
import type { CafeState } from "./cafe";

/** '맛있게 드세요!'가 떠 있는 시간 */
const THANKS_MS = 2400;

/**
 * 커피 바 주문 흐름. order → brewing(음료마다 추출 시간) → ready(바리스타가 잔을 내밀고 기다림) →
 * 내가 커피 바 앞에서 '음료 받기'를 눌러야 건네받음(take → served, 진동) → idle.
 * 사용자 요청: 받기 전까지 자동으로 주지 않음.
 * served = 건네받은 횟수(받으면 캐릭터가 앞을 봄), held = 지금 손에 든 음료(포장이면 밖에서도 들고 다님, 매장 잔은 나갈 때 두고 감 drop)
 */
export function useCafe() {
  const [cafe, setCafe] = useState<CafeState>({ phase: "idle" });
  const [held, setHeld] = useState<CafeDrink | null>(null);
  const [served, setServed] = useState(0);
  useEffect(() => {
    const { phase, drink } = cafe;
    if (!drink || (phase !== "brewing" && phase !== "served")) return;
    const id = setTimeout(() => setCafe({ phase: phase === "brewing" ? "ready" : "idle", drink }), phase === "brewing" ? drink.ms : THANKS_MS);
    return () => clearTimeout(id);
  }, [cafe]);
  const order = (drink: CafeDrink) => setCafe({ phase: "brewing", drink });
  const take = () => {
    if (cafe.phase !== "ready" || !cafe.drink) return;
    setHeld(cafe.drink);
    setServed((n) => n + 1);
    setCafe({ phase: "served", drink: cafe.drink });
    navigator.vibrate?.(30);
  };
  /** 매장 잔은 밖으로 못 들고 나감 */
  const drop = () => setHeld((h) => (h && !h.togo ? null : h));
  return { cafe, held, served, order, take, drop, busy: cafe.phase === "brewing" || cafe.phase === "ready" };
}
