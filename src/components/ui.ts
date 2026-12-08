/**
 * 공통 클래스. 화면은 여기 있는 조각을 조립한다 (규칙은 globals.css 맨 위).
 * 패널 안 간격: 묶음 사이 gap-5, 묶음 안 gap-2. 패널 사이 gap-3.
 */

/** 화면: 검은 프레임 위에 패널이 쌓인다 */
export const shell =
  "mx-auto flex w-full max-w-md flex-1 flex-col gap-3 px-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),2rem)]";

/** 기본 패널 (배경색은 따로: bg-paper · bg-cream · bg-fog) */
export const panel = "panel flex flex-col gap-5 px-5 py-6";

/** 프레임 위의 흰 주 버튼 */
export const primaryBtn =
  "min-h-14 rounded-btn bg-frame-ink px-5 text-body font-bold text-ink active:opacity-80 disabled:opacity-30";

/** 프레임 위의 진한 회색 버튼 */
export const darkBtn =
  "min-h-12 rounded-btn bg-tile-dark px-4 font-mono text-cap text-frame-ink active:opacity-80";

/** 종이 위의 작은 잉크 버튼 (입력칸 옆) */
export const inkBtn =
  "min-h-11 rounded-field bg-ink px-4 font-mono text-cap text-paper active:opacity-80 disabled:opacity-30";

/** [×] [+] 같은 모노 글자 버튼. 글자는 작아도 누르는 자리는 44px */
export const textBtn =
  "inline-flex min-h-11 min-w-11 items-center justify-center font-mono text-cap active:opacity-60";

/** 종이 위 입력칸 */
export const field =
  "min-h-11 rounded-field border border-line bg-paper px-3 text-body text-ink placeholder:text-muted focus:border-ink focus:outline-none";

/** 패널 제목 */
export const titleText = "text-title font-bold";

/** 프레임 위 상단 줄 가운데 글씨 */
export const topLabel = "font-mono text-cap text-frame-muted";

/** ① ② … ⑳ */
export const circled = (n: number) => (n >= 1 && n <= 20 ? String.fromCharCode(0x245f + n) : `(${n})`);

export const EN_WEEKDAYS = ["M", "Tu", "W", "Th", "F", "Sa", "Su"];
export const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
