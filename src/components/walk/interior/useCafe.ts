"use client";

import { useEffect, useState } from "react";
import type { CafeDrink } from "@/lib/walk/cafeMenu";
import type { CafeState } from "./cafe";

/** '맛있게 드세요!'가 떠 있는 시간 */
const THANKS_MS = 2400;
/** 탁자에 앉아 있는 동안 한 모금(1초마다 이만큼 줄어듦, 약 40초면 다 마심) */
const SIP = 0.025;

/** 마시는 중인 음료: left = 남은 양(1 = 가득) */
export type HeldDrink = CafeDrink & { left: number };

/**
 * 커피 바 주문 흐름. order → brewing(drink.steps 를 차례로: 원두 갈기 → 샷 · 브루잉 → 라떼아트 …) → ready(라이스가 잔을 내밀고 기다림) →
 * 내가 커피 바 앞에서 '음료 받기'를 눌러야 건네받음(take → served, 진동) → idle.
 * 사용자 요청: 받기 전까지 자동으로 주지 않음.
 * served = 건네받은 횟수(받으면 캐릭터가 앞을 봄), held = 지금 손에 든 음료(포장이면 밖에서도 들고 다님, 매장 잔은 나갈 때 두고 감 drop).
 * sipping = 탁자에 앉아 매장 잔을 마시는 중 → 남은 양이 조금씩 줄어듦(사용자 요청), bench = 밖 벤치에 앉아 포장 커피를 마시는 중
 */
export function useCafe(sipping: boolean, bench = false) {
  const [cafe, setCafe] = useState<CafeState>({ phase: "idle" });
  const [held, setHeld] = useState<HeldDrink | null>(null);
  const [served, setServed] = useState(0);
  useEffect(() => {
    const { phase, drink, step = 0 } = cafe;
    if (!drink || (phase !== "brewing" && phase !== "served")) return;
    const last = step >= drink.steps.length - 1;
    const next = (): CafeState => (phase === "served" ? { phase: "idle", drink } : last ? { phase: "ready", drink } : { phase, drink, step: step + 1 });
    const id = setTimeout(() => setCafe(next()), phase === "brewing" ? drink.steps[step][1] : THANKS_MS);
    return () => clearTimeout(id);
  }, [cafe]);
  const drinking = !!held && held.left > 0 && (held.togo ? bench : sipping);
  useEffect(() => {
    if (!drinking) return;
    const id = setInterval(() => setHeld((h) => h && { ...h, left: Math.max(0, h.left - SIP) }), 1000);
    return () => clearInterval(id);
  }, [drinking]);
  const order = (drink: CafeDrink) => setCafe({ phase: "brewing", drink, step: 0 });
  const take = () => {
    if (cafe.phase !== "ready" || !cafe.drink) return;
    setHeld({ ...cafe.drink, left: 1 });
    setServed((n) => n + 1);
    setCafe({ phase: "served", drink: cafe.drink });
    navigator.vibrate?.(30);
  };
  /** 매장 잔은 밖으로 못 들고 나감 */
  const drop = () => setHeld((h) => (h && !h.togo ? null : h));
  return { cafe, held, served, order, take, drop, busy: cafe.phase === "brewing" || cafe.phase === "ready" };
}
