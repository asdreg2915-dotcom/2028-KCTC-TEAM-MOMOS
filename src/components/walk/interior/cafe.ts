import { createContext } from "react";
import type { CafeDrink } from "@/lib/walk/cafeMenu";

/** 로스터리 커피 바 주문 상태: idle → brewing(바리스타 추출) → ready(바리스타가 잔을 내밂) → served(내 손에 음료) */
export type CafePhase = "idle" | "brewing" | "ready" | "served";
/** step = brewing 중 지금 몇 번째 과정(drink.steps) */
export type CafeState = { phase: CafePhase; drink?: CafeDrink; step?: number };
export const CafeCtx = createContext<CafeState>({ phase: "idle" });
