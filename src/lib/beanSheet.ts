import type { BeanRow, BeanSheet } from "./types.ts";

/**
 * 문제 원두 적기 (순수 함수, 테스트 tests/beanSheet.test.ts).
 *  - 싱글: 줄마다 원두 이름 하나
 *  - 블렌드: 맨 위 베이스 원두 · % 를 줄마다 그대로 따라 쓰고(줄에서 고치면 그 줄만), 나머지 % 가 그 줄 문제 원두의 비율
 * 통계 · 공유 · 목표는 예전처럼 글자 목록(beans)만 본다. 그 목록은 여기서 만든다.
 */
export const emptySheet = (kind: BeanSheet["kind"] = "single"): BeanSheet => ({ kind, base: "", pct: null, rows: [{ name: "" }] });

export const baseOf = (s: BeanSheet, r: BeanRow) => r.base ?? s.base;
export const pctOf = (s: BeanSheet, r: BeanRow) => (r.pct === undefined ? s.pct : r.pct);
/** 문제 원두 비율 = 100 − 베이스 비율 */
export const restOf = (s: BeanSheet, r: BeanRow) => {
  const p = pctOf(s, r);
  return p === null ? null : 100 - p;
};

export function rowText(s: BeanSheet, r: BeanRow): string {
  const name = r.name.trim();
  if (s.kind === "single") return name;
  const base = baseOf(s, r).trim();
  const p = pctOf(s, r);
  if (!base || p === null) return name;
  if (p === 100) return `${base} 100%`;
  // 문제 원두를 아직 안 적은 줄은 목록에 넣지 않는다
  if (!name) return "";
  return p === 0 ? `${name} 100%` : `${base} ${p}% + ${name} ${100 - p}%`;
}

/** 적힌 줄만, 같은 것은 한 번 */
export const sheetBeans = (s: BeanSheet) => [...new Set(s.rows.map((r) => rowText(s, r)).filter(Boolean))];

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** 저장된 기록 → 적는 칸. 예전 기록이나 예전 버전 기기가 목록만 고친 기록은 그 목록을 싱글로 */
export function toSheet(beans: string[], sheet?: BeanSheet): BeanSheet {
  if (sheet && same(sheetBeans(sheet), beans)) return sheet;
  return { ...emptySheet(), rows: beans.length ? beans.map((name) => ({ name })) : [{ name: "" }] };
}

/** 비워 둔 줄 칸은 다시 베이스를 따라가게 */
export const tidy = (s: BeanSheet): BeanSheet => ({
  ...s,
  rows: s.rows.map((r) => ({
    name: r.name,
    ...(r.base?.trim() && r.base !== s.base ? { base: r.base } : {}),
    ...(r.pct !== undefined && r.pct !== null && r.pct !== s.pct ? { pct: r.pct } : {}),
  })),
});

/** % 칸 글자 → 0~100 정수 (빈칸은 null) */
export const parsePct = (text: string) => {
  const d = text.replace(/\D/g, "").slice(0, 3);
  return d ? Math.min(100, Number(d)) : null;
};
