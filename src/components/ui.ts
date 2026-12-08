/** 화면 공통 여백 (노치·홈바 안전영역 포함) */
export const shell =
  "mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),2rem)]";

/** 검정 주 버튼 */
export const primaryBtn =
  "rounded-2xl bg-ink py-4 text-base font-bold text-bg active:opacity-80 disabled:opacity-30";

/** [+] 처럼 대괄호로 쓰는 모노 텍스트 버튼 */
export const textBtn =
  "font-mono text-sm uppercase tracking-wide text-ink active:opacity-60";

/** 흰 카드 위 보조 버튼 */
export const ghostBtn =
  "rounded-2xl border border-line bg-cell py-3 text-sm font-medium active:bg-tile";

export const field =
  "rounded-xl border border-line bg-cell px-3 py-2.5 text-base placeholder:text-muted/70 focus:border-ink focus:outline-none";

export const card = "rounded-[20px] bg-cell";

/** ① ② … ⑳ */
export const circled = (n: number) => (n >= 1 && n <= 20 ? String.fromCharCode(0x245f + n) : `(${n})`);

export const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];
