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

/** 문제 원두별: 나온 세션 수와 그 세션들의 정답률 */
export function byBean(sessions: Session[]) {
  const map = new Map<string, Session[]>();
  for (const s of sessions) for (const b of s.beans) map.set(b, [...(map.get(b) ?? []), s]);
  return [...map.entries()]
    .map(([name, list]) => ({ name, count: list.length, ...accuracy(list) }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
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

/** 활동 배지 (러닝 앱의 "최고 기록" 배지처럼): 같은 사람·같은 세트 수 안에서 비교 */
export type Badge = "pb" | "perfect" | "fastest";

export const BADGE_NAME: Record<Badge, string> = {
  pb: "개인 최고",
  perfect: "만점",
  fastest: "만점 최단 시간",
};

export function badges(session: Session, all: Session[]): Badge[] {
  const sc = score(session);
  if (!sc.done) return [];
  const out: Badge[] = [];
  const peers = all.filter((s) => s.profileId === session.profileId && s.setCount === session.setCount);
  if (personalBests(peers)[0]?.session.id === session.id && peers.length > 1) out.push("pb");
  if (sc.correct === sc.total) {
    out.push("perfect");
    const perfectTimes = peers
      .filter((s) => s.timeMs !== null && score(s).done && score(s).correct === score(s).total)
      .sort((a, b) => a.timeMs! - b.timeMs!);
    if (session.timeMs !== null && perfectTimes.length > 1 && perfectTimes[0].id === session.id) out.push("fastest");
  }
  return out;
}
