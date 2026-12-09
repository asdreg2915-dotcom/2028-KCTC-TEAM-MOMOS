import type { Plan, Rsvp, Session } from "../types";
import type { Look } from "./look.ts";
import type { CupId, Extra, Facts } from "./types.ts";

/**
 * 이 기기의 실제 기록 → 판정용 사실. 채점은 연결돼 있다(세트 하나 = 문제 하나, 처음 제출한 답).
 * 참석 기록은 아직 앱에 없어서 attendanceLinked = false → 서버가 등급을 계산하지 않는다.
 * extra = 엉뚱한 목표(시간대 · 복기 · 원두 · 꾸미기 · 선반 · 일정)용 요약.
 */
export interface FactContext {
  profileId: string;
  plans: Plan[];
  rsvps: Rsvp[];
  look: Look | null;
  slots: (CupId | null)[];
}

export function recordFacts(sessions: Session[], ctx?: FactContext): Facts {
  const done = sessions.filter((s) => s.status === "submitted" && s.submittedAt);
  return {
    source: "records",
    attendanceLinked: false,
    opportunities: [],
    answers: done.flatMap((s) =>
      s.sets.map((set, i) => ({
        questionId: `${s.id}:${i}`,
        answeredAt: s.submittedAt as number,
        graded: set.answer !== null,
        correct: set.answer !== null && set.pick === set.answer,
        session: s.id,
        sessionSize: s.sets.length,
      })),
    ),
    ...(ctx ? { extra: extraFacts(done, ctx) } : {}),
  };
}

function extraFacts(done: Session[], ctx: FactContext): Extra {
  const look = ctx.look;
  return {
    sessions: done.map((s) => {
      const marks = s.sets.flatMap((x) => x.marks);
      const start = s.startedAt ?? (s.untimed ? null : s.submittedAt);
      return {
        id: s.id,
        date: s.date,
        hour: start === null ? null : new Date(start).getHours(),
        setCount: s.setCount,
        timeMs: s.timeMs,
        limitMs: s.setCount * 60_000,
        untimed: s.untimed,
        submittedAt: s.submittedAt as number,
        beans: s.beans,
        noteLen: s.note.trim().length,
        marks: { o: marks.filter((m) => m === "o").length, x: marks.filter((m) => m === "x").length, t: marks.filter((m) => m === "tri").length },
        picks: s.sets.map((x) => x.pick),
        answers: s.sets.map((x) => x.answer),
      };
    }),
    look: look ? { filled: [look.hat, look.hair, look.glasses, look.neck, look.outfit, look.hold].filter(Boolean).length, body: look.body } : null,
    placed: ctx.slots.filter(Boolean).length,
    teamPlans: ctx.plans.filter((p) => p.team && p.profileId === ctx.profileId).length,
    rsvpYes: ctx.rsvps.filter((r) => r.profileId === ctx.profileId && r.answer === "yes").length,
  };
}
