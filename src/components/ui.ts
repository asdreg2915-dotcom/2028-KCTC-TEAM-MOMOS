/** 화면 공통 여백 (노치·홈바 안전영역 포함) */
export const shell =
  "mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),2rem)]";

export const primaryBtn =
  "rounded-xl bg-roast py-4 text-base font-bold text-white active:brightness-90 disabled:opacity-40 dark:text-bg";

export const ghostBtn =
  "rounded-xl border border-line bg-cell py-3 text-sm font-medium active:bg-surface";

export const field =
  "rounded-lg border border-line bg-cell px-3 py-2.5 text-base placeholder:text-muted/70 focus:border-roast focus:outline-none";
