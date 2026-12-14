/**
 * 산책 로스터리 '주문하기' 메뉴 = 모모스 로스터리&커피바(영도) 스마트오더(매장 QR 주문)에 실제로 올라 있는 음료만.
 * 확인한 곳: 방문 후기 · 맛집 안내 글의 영도점 메뉴판(에스프레소 · 아메리카노 · 필터커피 · 모모스 맛사탕 · 말차라떼 · 감잎차 · 시트리앙 감귤쥬스).
 * 철마다 바뀌는 메뉴(이른 봄 쑥차 등)와 가격은 넣지 않음. 게임 속 주문이라 결제 없음.
 * cup = 받는 잔(Mascot hold), color = 잔 속 음료 색(그림 토큰), how = 바리스타가 만드는 자리, ms = 추출 시간
 */
export type DrinkHow = "machine" | "pour" | "pitcher";
export type CafeDrink = { id: string; name: string; note: string; cup: "glass" | "demi"; color: string; how: DrinkHow; ms: number };

export const CAFE_MENU: CafeDrink[] = [
  { id: "matsatang", name: "모모스 맛사탕", note: "에스프레소 밀크 + 맛 설탕 · 영도 시그니처", cup: "demi", color: "var(--roast-light)", how: "machine", ms: 4500 },
  { id: "espresso", name: "에스프레소", note: "진하게 한 잔", cup: "demi", color: "var(--espresso)", how: "machine", ms: 3500 },
  { id: "americano", name: "아메리카노", note: "에스프레소 + 물", cup: "glass", color: "var(--roast-dark)", how: "machine", ms: 4000 },
  { id: "filter", name: "필터커피", note: "그날 원두로 손으로 내림", cup: "glass", color: "var(--glaze-brown)", how: "pour", ms: 6500 },
  { id: "matcha", name: "말차라떼", note: "말차 + 데운 우유", cup: "glass", color: "var(--sage)", how: "machine", ms: 4500 },
  { id: "gamip", name: "감잎차", note: "따뜻한 차", cup: "glass", color: "var(--butter-deep)", how: "pour", ms: 4000 },
  { id: "citrus", name: "시트리앙 감귤쥬스", note: "감귤 주스", cup: "glass", color: "var(--tangerine)", how: "pitcher", ms: 3000 },
];

export const drinkOf = (id: string | null | undefined) => CAFE_MENU.find((d) => d.id === id);
