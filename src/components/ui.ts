/** 화면 공통 여백 (노치·홈바 안전영역 포함) */
export const shell =
  "mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pb-[max(env(safe-area-inset-bottom),2rem)]";

/** 마커 그림자가 있는 손그림 주 버튼 */
export const primaryBtn =
  "sketch marker-shadow border-2 border-ink bg-main py-3 font-hand text-2xl font-bold text-white disabled:opacity-40 dark:text-bg";

export const ghostBtn =
  "sketch-a marker-shadow border-2 border-ink bg-cell py-2.5 font-hand text-xl font-bold";

export const field =
  "sketch-b border-2 border-ink bg-cell px-3.5 py-2.5 text-base placeholder:text-muted/70 focus:border-main focus:outline-none";

/** 손글씨 제목 */
export const h1 = "font-hand text-[38px] font-bold leading-none";
export const h2 = "font-hand text-[26px] font-bold leading-none";

/** Balsamiq 노란 메모(콜아웃) */
export const note =
  "sketch-c border-2 border-ink bg-note px-3 py-2 text-sm text-black";
