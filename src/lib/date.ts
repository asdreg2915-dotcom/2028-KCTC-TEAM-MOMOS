/** 로컬 날짜 YYYY-MM-DD (toISOString은 UTC라 쓰지 않는다) */
export function ymd(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const today = () => ymd(new Date());

/** "YYYY-MM-DD"를 로컬 자정 Date로 (new Date(str)은 UTC로 읽는다) */
export function parseYmd(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
