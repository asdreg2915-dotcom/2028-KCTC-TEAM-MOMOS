/**
 * 공통 클래스. 화면은 여기 조각을 조립한다 (규칙은 globals.css 맨 위).
 * 화면 = 위 머리줄 + 카드들(gap-3) + 아래 탭 막대. 카드 안 묶음 사이 gap-4, 묶음 안 gap-2.
 */

/** 화면: 아래 탭 막대 자리만큼 비운다 */
export const shell =
  "mx-auto flex w-full max-w-md flex-1 flex-col gap-3 px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-28";

/** 탭 막대 없는 화면 (기록 상세 등) */
export const shellPlain =
  "mx-auto flex w-full max-w-md flex-1 flex-col gap-3 px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),2rem)]";

/** 카드 바탕 (간격 없이). 간격을 달리 줄 때 cardBase + gap-N */
export const cardBase = "flex flex-col rounded-card bg-surface p-4";

/** 카드 */
export const card = `${cardBase} gap-4`;

/** 주 버튼: 지금 할 일 하나 */
export const primaryBtn =
  "flex min-h-14 items-center justify-center gap-2 rounded-full bg-accent px-5 text-lead font-bold text-on-accent active:opacity-80 disabled:opacity-30";

/** 입력칸 옆 작은 주 버튼 (추가 · 만들기). 입력칸과 같은 높이·모서리 */
export const smallPrimaryBtn =
  "flex min-h-12 shrink-0 items-center justify-center gap-1 rounded-btn bg-accent px-4 text-body font-bold text-on-accent active:opacity-80 disabled:opacity-30";

/** 보조 버튼 */
export const secondaryBtn =
  "flex min-h-12 items-center justify-center gap-2 rounded-btn bg-raised px-4 text-body font-semibold text-text active:opacity-80 disabled:opacity-30";

/** 글자만 있는 작은 버튼. 누르는 자리는 44px */
export const textBtn =
  "inline-flex min-h-11 min-w-11 items-center justify-center text-body font-semibold active:opacity-60";

/** 입력칸 */
export const field =
  "min-h-12 rounded-btn border border-line bg-raised px-3 text-body text-text placeholder:text-sub focus:border-accent focus:outline-none";

/**
 * 지표 줄: 모든 화면의 3칸 숫자 줄은 같은 열에 선다 (카드 안 x = 32 · 143 · 255, Figma 그리드와 같음).
 * 6열 그리드(여백 32, 거터 8)의 1·3·5열 시작점.
 */
export const metrics = "grid grid-cols-3 gap-2";

/** 상태 칩 */
export const chip = "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-raised px-2 py-1 text-cap font-semibold uppercase";

/** 고르는 알약 (꾸미기 · 데모 시나리오). 고른 것은 잉크로 채우고 ✓ */
export const choice = (on: boolean) =>
  `inline-flex min-h-12 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full px-4 text-body font-semibold active:opacity-80 ${on ? "bg-accent text-on-accent" : "bg-raised text-text"}`;

/** 훈련 종류 색 (코칭 앱처럼 종류마다 한 색): 8세트 = accent, 6세트 = alt */
export const TYPE = {
  8: { name: "준결선·결선", text: "text-accent", bg: "bg-accent", border: "border-accent" },
  6: { name: "예선·본선", text: "text-alt", bg: "bg-alt", border: "border-alt" },
} as const;

export const KO_DAY = ["일", "월", "화", "수", "목", "금", "토"];
export const KO_WEEK = ["월", "화", "수", "목", "금", "토", "일"];
