import type { Session } from "../types";
import type { Facts } from "./types.ts";

/**
 * 이 기기의 실제 기록 → 판정용 사실. 채점은 연결돼 있다(세트 하나 = 문제 하나, 처음 제출한 답).
 * 참석 기록은 아직 앱에 없어서 attendanceLinked = false → 서버가 등급을 계산하지 않는다.
 */
export function recordFacts(sessions: Session[]): Facts {
  return {
    source: "records",
    attendanceLinked: false,
    opportunities: [],
    answers: sessions
      .filter((s) => s.status === "submitted" && s.submittedAt)
      .flatMap((s) =>
        s.sets.map((set, i) => ({
          questionId: `${s.id}:${i}`,
          answeredAt: s.submittedAt as number,
          graded: set.answer !== null,
          correct: set.answer !== null && set.pick === set.answer,
          session: s.id,
          sessionSize: s.sets.length,
        })),
      ),
  };
}
