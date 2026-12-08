import { lastBoundary } from "./grade.ts";
import type { CupId, Facts, GradeState } from "./types.ts";

/**
 * 데모 데이터: 화면에 늘 '데모 데이터'로 표시한다. 실제 유저 등급과 섞지 않는다 (scope = demo:<id>).
 * 기간 안에 끝난 일정 + 취소 · 면제 · 진행 중 일정을 섞어 규칙이 보이게 했다.
 */
export interface Scenario {
  id: string;
  name: string;
  about: string;
  /** 최근 28일 참여 기회 · 참석, 문제 · 정답 */
  opp: number;
  att: number;
  q: number;
  c: number;
  /** 지난 정기 집계 등급 */
  prev: GradeState["grade"] | null;
  /** 이미 받아 둔 컵 */
  owned: CupId[];
}

export const SCENARIOS: Scenario[] = [
  { id: "steady", name: "꾸준함", about: "참석 90% · 정답 86%, 지난 등급 골드 → 다이아 승급", opp: 20, att: 18, q: 30, c: 26, prev: 2, owned: [] },
  { id: "capped", name: "참석률 상한", about: "정답 100%여도 참석 77%라 골드까지", opp: 18, att: 14, q: 24, c: 24, prev: null, owned: [] },
  { id: "demote", name: "강등", about: "지난 등급 다이아, 참석 82%로 떨어짐 · 받은 컵은 그대로", opp: 17, att: 14, q: 24, c: 22, prev: 3, owned: ["check-espresso", "petal-mug", "cherry-cup"] },
  { id: "fresh", name: "신규", about: "참여 2회 · 채점 4문제 → 집계 중", opp: 2, att: 1, q: 4, c: 3, prev: null, owned: [] },
  { id: "protect", name: "집계 중 보호", about: "지난 등급 플래티넘, 이번 기간 표본 부족 → 내리지 않음", opp: 3, att: 1, q: 5, c: 2, prev: 4, owned: [] },
];

const DAY = 86_400_000;

export function demoFacts(s: Scenario, now: number): Facts {
  // 정기 집계 시점(지난 월요일 0시) 기준 28일 안에 고르게 깐다
  const point = lastBoundary(now);
  const step = (26 * DAY) / Math.max(1, s.opp);
  const opportunities: Facts["opportunities"] = Array.from({ length: s.opp }, (_, i) => {
    const endsAt = point - DAY - i * step;
    return { id: `${s.id}-o${i}`, startsAt: endsAt - 2 * 3_600_000, endsAt, status: "scheduled", attended: i < s.att };
  });
  // 참석률에서 빠지는 일정: 취소 · 면제 · 아직 진행 중
  opportunities.push(
    { id: `${s.id}-cancel`, startsAt: point - 3 * DAY, endsAt: point - 3 * DAY + 3_600_000, status: "cancelled", attended: false },
    { id: `${s.id}-exempt`, startsAt: point - 5 * DAY, endsAt: point - 5 * DAY + 3_600_000, status: "exempt", attended: false },
    { id: `${s.id}-live`, startsAt: now - 3_600_000, endsAt: now + 3_600_000, status: "scheduled", attended: false },
  );
  const answers: Facts["answers"] = Array.from({ length: s.q }, (_, i) => ({
    questionId: `${s.id}-q${i}`,
    answeredAt: point - DAY - (i % 25) * DAY,
    graded: true,
    correct: i < s.c,
    // 답안지 하나 = 6세트
    session: `${s.id}-s${Math.floor(i / 6)}`,
    sessionSize: 6,
  }));
  // 같은 문제를 나중에 다시 맞힌 답 (처음 답만 세므로 무시된다)
  if (s.q > s.c) answers.push({ questionId: `${s.id}-q${s.q - 1}`, answeredAt: now - 3_600_000, graded: true, correct: true });
  return { source: "demo", attendanceLinked: true, opportunities, answers };
}

/** 지난 정기 집계 결과 (지난주 월요일에 매긴 것으로) */
export function demoPrev(s: Scenario, now: number): GradeState | null {
  if (s.prev === null) return null;
  const at = lastBoundary(now) - 7 * DAY;
  return { grade: s.prev, status: "ranked", evaluatedAt: at, nextAt: at + 7 * DAY, attendance: null, accuracy: null, opportunities: 0, answers: 0, change: "keep", reason: "지난 집계" };
}
