import { score } from "./score.ts";
import type { Profile, Session } from "./types.ts";

/**
 * 팀 통계: 같은 세션 방(roomId)에서 푼 답안지를 한 '팀 세션'으로 묶어 사람마다 비교한다.
 * 방 없이 푼 예전 기록은 같은 날 같은 세트 수끼리 묶는다. 채점이 하나라도 된 제출 답안지만.
 */
export interface TeamRow {
  session: Session;
  name: string;
  correct: number;
  graded: number;
  rate: number;
}

export interface TeamSession {
  key: string;
  date: string;
  setCount: number;
  /** 세션 방으로 묶였으면 true (아니면 날짜·세트 수로 묶은 예전 기록) */
  room: boolean;
  rows: TeamRow[];
  /** 이 묶음 전체 정답률 */
  rate: number;
  beans: string[];
}

const graded = (s: Session) => s.status === "submitted" && score(s).graded > 0;

export function teamSessions(sessions: Session[], profiles: Profile[]): TeamSession[] {
  const names = new Map(profiles.map((p) => [p.id, p.name]));
  const groups = new Map<string, Session[]>();
  for (const s of sessions) {
    if (!graded(s) || !names.has(s.profileId)) continue;
    const key = s.roomId ? `room:${s.roomId}` : `${s.date}|${s.setCount}`;
    groups.set(key, [...(groups.get(key) ?? []), s]);
  }
  return [...groups.entries()]
    .map(([key, list]) => {
      const rows = list
        .map((s) => {
          const sc = score(s);
          return { session: s, name: names.get(s.profileId)!, correct: sc.correct, graded: sc.graded, rate: Math.round((sc.correct / sc.graded) * 100) };
        })
        // 많이 맞힌 순, 같으면 빨리 낸 순
        .sort((a, b) => b.correct - a.correct || (a.session.timeMs ?? Infinity) - (b.session.timeMs ?? Infinity));
      const c = rows.reduce((n, r) => n + r.correct, 0);
      const g = rows.reduce((n, r) => n + r.graded, 0);
      return { key, date: list[0].date, setCount: list[0].setCount, room: key.startsWith("room:"), rows, rate: Math.round((c / g) * 100), beans: [...new Set(list.flatMap((s) => s.beans))] };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || Math.max(...b.rows.map((r) => r.session.createdAt)) - Math.max(...a.rows.map((r) => r.session.createdAt)));
}

/** 사람별 전체 정답률 (채점한 세트 기준), 높은 순 */
export function teamRanking(sessions: Session[], profiles: Profile[]) {
  return profiles
    .map((p) => {
      let correct = 0;
      let total = 0;
      let count = 0;
      for (const s of sessions) {
        if (s.profileId !== p.id || !graded(s)) continue;
        const sc = score(s);
        correct += sc.correct;
        total += sc.graded;
        count++;
      }
      return { profile: p, correct, graded: total, sessions: count, rate: total ? Math.round((correct / total) * 100) : null };
    })
    .filter((r) => r.sessions > 0)
    .sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1) || b.graded - a.graded);
}
