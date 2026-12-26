import { weekOf } from "./calendar";
import { score } from "./score";
import { parseYmd, ymd } from "./store";
import type { Session, SetCount } from "./types";

export const pct = (c: number, g: number) => (g ? Math.round((c / g) * 100) : null);

/** 채점된 세트만 모은 정답률 */
export function accuracy(sessions: Session[]) {
  let c = 0;
  let g = 0;
  for (const s of sessions) {
    const sc = score(s);
    c += sc.correct;
    g += sc.graded;
  }
  return { correct: c, graded: g, rate: pct(c, g) };
}

/** 이번 주(월~일) 기록 */
export function thisWeek(sessions: Session[], now = new Date()) {
  const days = weekOf(now).map(ymd);
  return {
    days,
    sessions: sessions.filter((s) => days.includes(s.date)),
    perDay: days.map((d) => sessions.filter((s) => s.date === d).length),
  };
}

/** 오늘(또는 어제)까지 하루도 안 빠지고 훈련한 날 수 */
export function streak(sessions: Session[], now = new Date()) {
  const dates = new Set(sessions.map((s) => s.date));
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!dates.has(ymd(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (dates.has(ymd(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** 세트 번호별 정답률 (6세트 기록은 1~6번에만 들어간다) */
export function bySet(sessions: Session[]) {
  const length = sessions.some((s) => s.setCount === 8) ? 8 : 6;
  return Array.from({ length }, (_, i) => {
    let c = 0;
    let g = 0;
    for (const s of sessions) {
      const set = s.sets[i];
      if (!set || set.answer === null) continue;
      g++;
      if (set.pick === set.answer) c++;
    }
    return { set: i + 1, correct: c, graded: g, rate: pct(c, g) };
  });
}

/** 정답 컵이 몇 번째 줄에 있었을 때 맞혔나 (위치 버릇 찾기) */
export function byRow(sessions: Session[]) {
  return [0, 1, 2].map((row) => {
    let c = 0;
    let g = 0;
    for (const s of sessions)
      for (const set of s.sets) {
        if (set.answer !== row) continue;
        g++;
        if (set.pick === row) c++;
      }
    return { row: row + 1, correct: c, graded: g, rate: pct(c, g) };
  });
}

/** 오답률이 높았던 세션 (채점 끝난 것, 하나라도 틀린 것만). 높은 순 · 같으면 최근 순 */
export function hardest(sessions: Session[], n: number) {
  return sessions
    .filter((s) => score(s).done)
    .map((s) => {
      const wrong = s.sets.flatMap((x, i) => (x.pick === x.answer ? [] : [i + 1]));
      return { session: s, wrong, rate: Math.round((wrong.length / s.sets.length) * 100) };
    })
    .filter((r) => r.wrong.length > 0)
    .sort((a, b) => b.rate - a.rate || b.session.date.localeCompare(a.session.date) || b.session.createdAt - a.session.createdAt)
    .slice(0, n);
}

export interface Best {
  setCount: SetCount;
  session: Session;
  correct: number;
}

/** 세트 수별 최고 기록: 개수 많은 순, 같으면 시간 짧은 순, 그다음 먼저 낸 기록 */
export function personalBests(sessions: Session[]): Best[] {
  return ([8, 6] as SetCount[]).flatMap((n) => {
    const done = sessions
      .filter((s) => s.setCount === n && score(s).done)
      .map((s) => ({ setCount: n, session: s, correct: score(s).correct }))
      .sort(
        (a, b) =>
          b.correct - a.correct ||
          (a.session.timeMs ?? Infinity) - (b.session.timeMs ?? Infinity) ||
          a.session.createdAt - b.session.createdAt,
      );
    return done.length ? [done[0]] : [];
  });
}

/** 만점 횟수 */
export const perfects = (sessions: Session[]) =>
  sessions.filter((s) => {
    const sc = score(s);
    return sc.done && sc.correct === sc.total;
  }).length;

/** 날짜 오름차순 최근 n개 (채점 끝난 것) */
export function recentGraded(sessions: Session[], n: number) {
  return sessions
    .filter((s) => score(s).done)
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
    .slice(-n);
}

export const shortDate = (s: string) => {
  const d = parseYmd(s);
  return `${d.getMonth() + 1}/${d.getDate()}`;
};

