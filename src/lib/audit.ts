import { score } from "./score.ts";
import type { Db, Session } from "./types.ts";

/**
 * 기록 점검 (순수 함수, 테스트 tests/audit.test.ts): 3분 넘게 풀었는데 제출 · 채점이 안 끝나 통계에서 빠진 답안지.
 * 3분이 안 되는 것은 시험 삼아 연 것으로 보고 뺀다.
 */
export const REAL_PLAY_MS = 3 * 60_000;

export interface Gap {
  session: Session;
  name: string;
  kind: "unsubmitted" | "ungraded" | "partial";
  playMs: number;
}

/**
 * 푼 시간: 기록 시간 → 없으면 시작 ~ 제출(제출 전이면 마지막으로 답안지가 바뀐 때, edited), 제한 시간까지만.
 * edited 는 팀 저장이 기록마다 찍어 둔 시각이라 앱을 닫아 버린 답안지도 어디까지 풀었는지 알 수 있다.
 */
export function playMs(s: Session, edited: number | undefined): number | null {
  if (s.timeMs !== null) return s.timeMs;
  const end = s.submittedAt ?? edited;
  if (s.startedAt === null || end === undefined) return null;
  return Math.min(Math.max(0, end - s.startedAt), s.setCount * 60_000);
}

export function recordGaps(db: Pick<Db, "sessions" | "profiles">, edited: (id: string) => number | undefined, now: number): Gap[] {
  const names = new Map(db.profiles.map((p) => [p.id, p.name]));
  return db.sessions
    .flatMap((s): Gap[] => {
      const name = names.get(s.profileId);
      const play = playMs(s, edited(s.id));
      if (!name || play === null || play <= REAL_PLAY_MS) return [];
      const row = { session: s, name, playMs: play };
      if (s.status !== "submitted") {
        // 지금 풀고 있는 것은 누락이 아니다
        return s.startedAt !== null && now - s.startedAt < s.setCount * 60_000 ? [] : [{ ...row, kind: "unsubmitted" }];
      }
      const sc = score(s);
      return sc.done ? [] : [{ ...row, kind: sc.graded ? "partial" : "ungraded" }];
    })
    .sort((a, b) => b.session.date.localeCompare(a.session.date) || b.session.createdAt - a.session.createdAt);
}
