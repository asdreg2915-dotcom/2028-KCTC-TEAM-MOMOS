import type { Answer, Facts, Grade, GradeState, Settings } from "./types.ts";

/**
 * 스푼 등급 판정 (서버에서만 부른다). 평균 내지 않는다:
 *  1) 참석률로 받을 수 있는 최고 등급(상한)을 정하고
 *  2) 그 상한 안에서 정답률 조건까지 채운 가장 높은 등급을 준다.
 * 정기 집계(매주 월요일 0시, 한국 시간)에만 바뀐다. 끝난 일정 · 채점 끝난 답만 센다.
 * 강등은 참석률이 지금 등급의 유지 기준 아래로 내려갔을 때만. 정답률이 떨어진 것만으로는 내리지 않는다.
 * 표본이 모자라면 '집계 중' — 등급을 새로 매기지도, 내리지도 않는다.
 */

export const GRADE_NAMES = ["브론즈 스푼", "실버 스푼", "골드 스푼", "다이아 스푼", "플래티넘 스푼"] as const;
const SHORT = ["브론즈", "실버", "골드", "다이아", "플래티넘"] as const;

export const DEFAULT_SETTINGS: Settings = {
  periodDays: 28,
  thresholds: [
    { attendance: 60, accuracy: 50 },
    { attendance: 75, accuracy: 65 },
    { attendance: 85, accuracy: 80 },
    { attendance: 95, accuracy: 90 },
  ],
  minOpportunities: 4,
  minAnswers: 10,
};

const DAY = 86_400_000;
const KST = 9 * 3_600_000;

/** at 이전 가장 가까운 월요일 0시 (한국 시간) = 정기 집계 시점 */
export function lastBoundary(at: number): number {
  const local = at + KST;
  const dayStart = Math.floor(local / DAY) * DAY;
  const weekday = (new Date(dayStart).getUTCDay() + 6) % 7; // 월=0
  return dayStart - weekday * DAY - KST;
}

/** 같은 문제는 처음 낸 유효(채점 끝난) 답 1건만 */
export function firstValidAnswers(answers: Answer[]): Answer[] {
  const first = new Map<string, Answer>();
  for (const a of answers) {
    if (!a.graded) continue;
    const prev = first.get(a.questionId);
    if (!prev || a.answeredAt < prev.answeredAt) first.set(a.questionId, a);
  }
  return [...first.values()];
}

/** 기간 안 참석 · 정답 집계. 끝난 일정(endsAt ≤ at)만, 취소 · 면제 제외 */
export function measure(facts: Facts, from: number, at: number) {
  const opps = facts.opportunities.filter((o) => o.status === "scheduled" && o.endsAt <= at && o.endsAt > from);
  const attended = opps.filter((o) => o.attended).length;
  const answers = firstValidAnswers(facts.answers).filter((a) => a.answeredAt <= at && a.answeredAt > from);
  const correct = answers.filter((a) => a.correct).length;
  return {
    opportunities: opps.length,
    answers: answers.length,
    attendance: opps.length ? (attended / opps.length) * 100 : 0,
    accuracy: answers.length ? (correct / answers.length) * 100 : 0,
  };
}

const pct = (n: number) => Math.floor(n + 1e-9);

/** 지금 판정. prev 는 지난 정기 집계 결과 */
export function evaluate(facts: Facts, settings: Settings, prev: GradeState | null, at: number): GradeState {
  const T = settings.thresholds;
  const keep: Grade = prev?.grade ?? 0;
  const base = { evaluatedAt: at, nextAt: at + 7 * DAY };

  if (!facts.attendanceLinked) {
    return { ...base, grade: keep, status: "unlinked", attendance: null, accuracy: null, opportunities: 0, answers: 0, change: "keep", reason: "참석 데이터가 아직 연결되지 않아 등급을 계산하지 않아요" };
  }

  const m = measure(facts, at - settings.periodDays * DAY, at);
  const shown = { attendance: pct(m.attendance), accuracy: m.answers ? pct(m.accuracy) : null, opportunities: m.opportunities, answers: m.answers };

  if (m.opportunities < settings.minOpportunities || m.answers < settings.minAnswers) {
    return {
      ...base,
      ...shown,
      attendance: m.opportunities ? shown.attendance : null,
      grade: keep,
      status: "collecting",
      change: "keep",
      reason: `집계 중 · 참여 기회 ${m.opportunities}/${settings.minOpportunities}회 · 채점 ${m.answers}/${settings.minAnswers}문제${prev ? ` · ${SHORT[keep]} 유지` : ""}`,
    };
  }

  // 1) 참석률 상한
  let cap: Grade = 0;
  for (let g = 1; g <= 4; g++) if (m.attendance >= T[g - 1].attendance) cap = g as Grade;
  // 2) 상한 안에서 정답률까지 채운 최고 등급
  let eligible: Grade = 0;
  for (let g = 1; g <= cap; g++) if (m.accuracy >= T[g - 1].accuracy) eligible = g as Grade;

  const att = `참석률 ${shown.attendance}%`;
  const acc = `정답률 ${shown.accuracy}%`;
  let grade: Grade;
  let change: GradeState["change"];
  let reason: string;

  if (eligible > keep) {
    grade = eligible;
    change = "up";
    reason = `${att} · ${acc} → ${SHORT[grade]} 승급`;
  } else if (keep > 0 && m.attendance < T[keep - 1].attendance) {
    // 참석률이 지금 등급의 유지 기준 아래 → 참석률 상한까지 내린다 (정답률은 따지지 않는다)
    grade = Math.min(keep, cap) as Grade;
    change = "down";
    reason = `${att} · ${SHORT[keep]} 유지 기준 ${T[keep - 1].attendance}% → ${SHORT[grade]}`;
  } else {
    // 정답률만 떨어졌으면 그대로
    grade = keep;
    change = prev ? "keep" : "first";
    reason = `${att} · ${acc} · ${SHORT[keep]}${prev ? " 유지" : ""}`;
  }

  // 다음 등급까지 무엇이 모자란지 (참석률이 먼저)
  if (grade < 4) {
    const next = T[grade as 0 | 1 | 2 | 3];
    const hint = m.attendance < next.attendance ? `${SHORT[grade + 1]}는 참석률 ${next.attendance}%부터` : m.accuracy < next.accuracy ? `${SHORT[grade + 1]}는 정답률 ${next.accuracy}%부터` : "";
    if (hint && change !== "down") reason += ` · ${hint}`;
  }

  return { ...base, ...shown, grade, status: "ranked", change, reason };
}

/** 정기 집계: 지난 집계 이후 월요일 0시가 지났을 때만 새로 판정. 그 사이에는 그대로 */
export function scheduled(facts: Facts, settings: Settings, prev: GradeState | null, now: number): GradeState {
  const point = lastBoundary(now);
  const sameLink = (prev?.status !== "unlinked") === facts.attendanceLinked;
  if (prev && prev.evaluatedAt >= point && sameLink) return prev;
  return evaluate(facts, settings, prev, point);
}
