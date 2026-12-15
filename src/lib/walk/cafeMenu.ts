/**
 * 산책 로스터리 '주문하기' 메뉴 = 모모스 로스터리&커피바(영도) 스마트오더(매장 QR 주문)에 실제로 올라 있는 음료만.
 * 확인한 곳: 방문 후기 · 맛집 안내 글의 영도점 메뉴판(에스프레소 · 아메리카노 · 필터커피 · 모모스 맛사탕 · 말차라떼 · 감잎차 · 시트리앙 감귤쥬스),
 * 호뜨 = 사용자가 보내 준 모모스 인스타 새 메뉴 사진(흰 잔 + 옅은 거품 + 호박씨 · 해바라기씨 브리틀) — 인스타 글은 이 환경에서 못 읽음.
 * 철마다 바뀌는 메뉴(이른 봄 쑥차 등)와 가격은 넣지 않음. 게임 속 주문이라 결제 없음.
 * note = 짧은 음료 설명(사용자 요청: 메뉴마다 간략히). 모모스 공식 글(인스타 · 스마트스토어 · momos.co.kr)은 이 환경에서 읽지 못해(2026-12-15),
 *   음료 종류 그대로의 일반 설명 + 호뜨는 사진에 보이는 모습만 우리가 씀 — 레시피 · 원두 같은 매장 고유 내용은 넣지 않음. 공식 글을 찾으면 그대로 바꿀 것.
 * cup = 받는 잔(Mascot hold), color = 잔 속 음료 색(그림 토큰), steps = 만드는 과정(바리스타 라이스가 자리를 옮기며 차례로 보여 줌).
 * 시간은 실제 추출 시간에 비례(사용자 요청): 필터(뜸 + 푸어오버 약 3분) 가장 길게, 아메리카노 · 에스프레소(샷 약 30초) 빠르게, 시그니처는 그 사이
 */
export type Step = "grind" | "shot" | "water" | "milk" | "art" | "mix" | "bloom" | "pour" | "tea" | "juice" | "foam" | "top" | "finish";
export const STEP_LABEL: Record<Step, string> = {
  grind: "원두 가는 중",
  shot: "샷 추출 중",
  water: "물 붓는 중",
  milk: "우유 스팀 중",
  art: "라떼아트 중",
  mix: "말차 푸는 중",
  bloom: "뜸 들이는 중",
  pour: "브루잉 중",
  tea: "차 우리는 중",
  juice: "주스 따르는 중",
  foam: "거품 올리는 중",
  top: "브리틀 얹는 중",
  finish: "마무리 중",
};
export type DrinkCup = "glass" | "demi" | "hoatte";
/** togo = 포장(종이컵, 들고 나갈 수 있음), 아니면 매장 잔(테이블에서 마시고, 나갈 때는 두고 감) */
export type CafeDrink = { id: string; name: string; note?: string; cup: DrinkCup; color: string; steps: [Step, number][]; togo?: boolean };
/** 손에 드는 잔: 포장이면 종이컵 */
export const cupOf = (d: CafeDrink): "togo" | DrinkCup => (d.togo ? "togo" : d.cup);
/** 다 만드는 데 걸리는 시간 */
export const brewMs = (d: CafeDrink) => d.steps.reduce((t, [, ms]) => t + ms, 0);

const SHOT: [Step, number][] = [["grind", 800], ["shot", 2600]];

export const CAFE_MENU: CafeDrink[] = [
  { id: "hoatte", note: "부드러운 우유 거품 위에 호박씨 · 해바라기씨 브리틀을 얹은 새 메뉴", name: "호뜨", cup: "hoatte", color: "var(--foam)", steps: [...SHOT, ["foam", 2400], ["top", 1400]] },
  { id: "matsatang", note: "모모스의 시그니처 커피 음료", name: "모모스 맛사탕", cup: "demi", color: "var(--roast-light)", steps: [...SHOT, ["finish", 3000]] },
  { id: "espresso", note: "곱게 간 원두로 짧게 뽑아낸 진한 한 잔", name: "에스프레소", cup: "demi", color: "var(--espresso)", steps: SHOT },
  { id: "americano", note: "에스프레소에 물을 더해 깔끔하게", name: "아메리카노", cup: "glass", color: "var(--roast-dark)", steps: [...SHOT, ["water", 800]] },
  { id: "filter", note: "지금 파는 싱글 오리진 중 골라 손으로 내리는 커피", name: "필터커피", cup: "glass", color: "var(--glaze-brown)", steps: [["grind", 1000], ["bloom", 3000], ["pour", 10000]] },
  { id: "matcha", note: "말차를 곱게 풀고 스팀 우유를 더한 라떼", name: "말차라떼", cup: "glass", color: "var(--sage)", steps: [["mix", 1600], ["milk", 2400], ["art", 2800]] },
  { id: "gamip", note: "감잎을 우려낸 따뜻한 차", name: "감잎차", cup: "glass", color: "var(--butter-deep)", steps: [["tea", 5000]] },
  { id: "citrus", note: "감귤을 담은 상큼한 주스", name: "시트리앙 감귤쥬스", cup: "glass", color: "var(--tangerine)", steps: [["juice", 2500]] },
];

export const drinkOf = (id: string | null | undefined) => CAFE_MENU.find((d) => d.id === id);
