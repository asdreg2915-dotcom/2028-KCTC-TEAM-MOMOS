import { ymd } from "./store";

/** 월요일 시작 요일 번호 (월=0 … 일=6) */
export const mondayIndex = (d: Date) => (d.getDay() + 6) % 7;

/** 그 날짜가 속한 주의 월~일 */
export function weekOf(d: Date): Date[] {
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - mondayIndex(d));
  return Array.from({ length: 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

/** 달력 한 장: 월요일 시작 주 단위, 앞뒤 빈칸은 null */
export function monthWeeks(year: number, month: number): (Date | null)[][] {
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array(mondayIndex(first)).fill(null);
  for (let d = 1; d <= days; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

export const KO_WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"];

export function koDate(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return `${m}월 ${d}일 (${KO_WEEKDAY[dt.getDay()]})`;
}

export { ymd };
