/**
 * 산책 로스터리 '주문하기' 메뉴 = 모모스 로스터리&커피바(영도) 스마트오더(매장 QR 주문)에 실제로 올라 있는 음료만.
 * 확인한 곳: 방문 후기 · 맛집 안내 글의 영도점 메뉴판(에스프레소 · 아메리카노 · 필터커피 · 모모스 맛사탕 · 말차라떼 · 감잎차 · 시트리앙 감귤쥬스).
 * 철마다 바뀌는 메뉴(이른 봄 쑥차 등)와 가격은 넣지 않음. 게임 속 주문이라 결제 없음.
 * note = 음료 설명: 모모스가 직접 쓴 글(인스타 · 스마트오더)에 있는 것만 넣음 — 이 환경에서 확인한 것이 없어 지금은 모두 비움(사용자 요청: 없으면 빼기).
 * cup = 받는 잔(Mascot hold), color = 잔 속 음료 색(그림 토큰), how = 바리스타가 만드는 자리, ms = 추출 시간
 */
export type DrinkHow = "machine" | "pour" | "pitcher";
/** togo = 포장(종이컵, 들고 나갈 수 있음), 아니면 매장 잔(테이블에서 마시고, 나갈 때는 두고 감) */
export type CafeDrink = { id: string; name: string; note?: string; cup: "glass" | "demi"; color: string; how: DrinkHow; ms: number; togo?: boolean };
/** 손에 드는 잔: 포장이면 종이컵 */
export const cupOf = (d: CafeDrink): "togo" | "glass" | "demi" => (d.togo ? "togo" : d.cup);

export const CAFE_MENU: CafeDrink[] = [
  { id: "matsatang", name: "모모스 맛사탕", cup: "demi", color: "var(--roast-light)", how: "machine", ms: 4500 },
  { id: "espresso", name: "에스프레소", cup: "demi", color: "var(--espresso)", how: "machine", ms: 3500 },
  { id: "americano", name: "아메리카노", cup: "glass", color: "var(--roast-dark)", how: "machine", ms: 4000 },
  { id: "filter", name: "필터커피", cup: "glass", color: "var(--glaze-brown)", how: "pour", ms: 6500 },
  { id: "matcha", name: "말차라떼", cup: "glass", color: "var(--sage)", how: "machine", ms: 4500 },
  { id: "gamip", name: "감잎차", cup: "glass", color: "var(--butter-deep)", how: "pour", ms: 4000 },
  { id: "citrus", name: "시트리앙 감귤쥬스", cup: "glass", color: "var(--tangerine)", how: "pitcher", ms: 3000 },
];

export const drinkOf = (id: string | null | undefined) => CAFE_MENU.find((d) => d.id === id);
