/** 화면: 검은 프레임 위에 패널이 쌓인다 */
export const shell =
  "mx-auto flex w-full max-w-md flex-1 flex-col gap-3 px-2.5 pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),2rem)]";

/** 프레임 위의 흰 알약 주 버튼 */
export const primaryBtn =
  "rounded-[22px] bg-frame-ink py-4 text-base font-bold text-ink active:opacity-80 disabled:opacity-30";

/** 프레임 위의 진한 회색 버튼 */
export const darkBtn =
  "rounded-[22px] bg-tile-dark py-4 text-base font-bold text-frame-ink active:opacity-80";

/** 종이 위 입력칸 */
export const field =
  "rounded-xl border border-line bg-paper px-3 py-2.5 text-base text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none";

/** ① ② … ⑳ */
export const circled = (n: number) => (n >= 1 && n <= 20 ? String.fromCharCode(0x245f + n) : `(${n})`);

export const EN_WEEKDAYS = ["M", "Tu", "W", "Th", "F", "Sa", "Su"];
export const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
