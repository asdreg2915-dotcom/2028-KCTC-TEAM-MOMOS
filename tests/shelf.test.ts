// 스푼 등급 · 목표 컵 판정 테스트: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_SETTINGS as S, evaluate, firstValidAnswers, lastBoundary, scheduled } from "../src/lib/shelf/grade.ts";
import { bestWeekStreak, GOALS, newAwards, progress, revocations } from "../src/lib/shelf/goals.ts";
import type { Facts, GradeState } from "../src/lib/shelf/types.ts";

const DAY = 86_400_000;
const AT = Date.UTC(2026, 11, 7, 15); // 2026-12-08 00:00 KST (화)

/** 최근 기간에 참여 기회 n번 중 att번 참석, 문제 q개 중 c개 정답 */
function facts(n: number, att: number, q: number, c: number, extra: Partial<Facts> = {}): Facts {
  return {
    source: "demo",
    attendanceLinked: true,
    opportunities: Array.from({ length: n }, (_, i) => ({ id: `o${i}`, startsAt: AT - (i + 1) * DAY - 7200_000, endsAt: AT - (i + 1) * DAY, status: "scheduled" as const, attended: i < att })),
    answers: Array.from({ length: q }, (_, i) => ({ questionId: `q${i}`, answeredAt: AT - (i % 20 + 1) * DAY, graded: true, correct: i < c })),
    ...extra,
  };
}
const ranked = (grade: GradeState["grade"]): GradeState => ({ grade, status: "ranked", evaluatedAt: AT - 7 * DAY, nextAt: AT, attendance: 90, accuracy: 90, opportunities: 10, answers: 20, change: "keep", reason: "" });

test("참석률이 상한: 정답률 100%여도 참석률이 골드면 다이아 이상 불가", () => {
  const g = evaluate(facts(20, 16, 20, 20), S, null, AT); // 참석 80%, 정답 100%
  assert.equal(g.grade, 2);
  assert.match(g.reason, /다이아는 참석률 85%부터/);
});

test("상한 안에서 정답률 조건을 채운 가장 높은 등급", () => {
  assert.equal(evaluate(facts(20, 19, 20, 17), S, null, AT).grade, 3); // 95% / 85% → 다이아
  assert.equal(evaluate(facts(20, 20, 20, 19), S, null, AT).grade, 4); // 100% / 95% → 플래티넘
  assert.equal(evaluate(facts(20, 10, 20, 20), S, null, AT).grade, 0); // 50% → 브론즈
});

test("강등: 참석률이 지금 등급 유지 기준 아래로 → 참석률 상한까지, 이유 표시", () => {
  const g = evaluate(facts(17, 14, 20, 20), S, ranked(3), AT); // 14/17 = 82%
  assert.equal(g.grade, 2);
  assert.equal(g.change, "down");
  assert.match(g.reason, /참석률 82% · 다이아 유지 기준 85%/);
});

test("정답률만 떨어지면 강등하지 않는다", () => {
  const g = evaluate(facts(20, 18, 20, 8), S, ranked(3), AT); // 90% / 40%
  assert.equal(g.grade, 3);
  assert.equal(g.change, "keep");
});

test("표본 부족(신규)은 집계 중, 기존 등급도 내리지 않는다", () => {
  const fresh = evaluate(facts(2, 0, 3, 0), S, null, AT);
  assert.equal(fresh.status, "collecting");
  assert.equal(fresh.grade, 0);
  const kept = evaluate(facts(2, 0, 3, 0), S, ranked(4), AT);
  assert.equal(kept.status, "collecting");
  assert.equal(kept.grade, 4);
});

test("취소 · 면제 일정은 참석률에서 뺀다, 끝나지 않은 일정은 세지 않는다", () => {
  const f = facts(10, 8, 20, 20);
  f.opportunities.push(
    { id: "c", startsAt: AT - DAY, endsAt: AT - DAY + 1, status: "cancelled", attended: false },
    { id: "e", startsAt: AT - DAY, endsAt: AT - DAY + 1, status: "exempt", attended: false },
    { id: "live", startsAt: AT - 1000, endsAt: AT + 3600_000, status: "scheduled", attended: false },
  );
  const g = evaluate(f, S, null, AT);
  assert.equal(g.opportunities, 10);
  assert.equal(g.attendance, 80);
});

test("같은 문제는 처음 낸 유효 답 1건만", () => {
  const a = firstValidAnswers([
    { questionId: "q", answeredAt: 2, graded: true, correct: true },
    { questionId: "q", answeredAt: 1, graded: true, correct: false },
    { questionId: "q", answeredAt: 0, graded: false, correct: true },
  ]);
  assert.deepEqual(a.map((x) => [x.answeredAt, x.correct]), [[1, false]]);
});

test("정기 집계: 다음 월요일 전에는 바뀌지 않는다 (진행 중 일정으로 중간 강등 없음)", () => {
  const point = lastBoundary(AT);
  assert.equal(new Date(point + 9 * 3600_000).getUTCDay(), 1);
  const prev = { ...ranked(3), evaluatedAt: point };
  const same = scheduled(facts(20, 10, 20, 20), S, prev, AT + DAY);
  assert.equal(same, prev);
  const next = scheduled(facts(20, 10, 20, 20), S, prev, point + 7 * DAY + 1);
  assert.equal(next.grade, 0);
  assert.equal(next.change, "down");
});

test("참석 데이터가 없으면 등급을 계산하지 않는다", () => {
  const g = evaluate({ ...facts(0, 0, 30, 30), attendanceLinked: false }, S, null, AT);
  assert.equal(g.status, "unlinked");
});

test("컵: 달성 시 한 번만, 가진 컵은 다시 주지 않고 강등과 무관", () => {
  const goals = progress(facts(20, 19, 20, 19), AT);
  const first = newAwards(goals, []);
  assert.deepEqual(first.sort(), goals.filter((g) => g.done).map((g) => g.id).sort());
  for (const id of ["check-espresso", "petal-mug", "star-teacup", "stripe-bowl", "cherry-cup", "mint-glass"]) assert.ok(first.includes(id as never), id);
  assert.deepEqual(newAwards(goals, first), []);
  // 참석률이 떨어져 강등돼도 이미 가진 컵 목록은 판정이 건드리지 않는다 (회수 없음)
  const later = progress(facts(20, 5, 20, 19), AT);
  assert.deepEqual(newAwards(later, first), []);
});

test("한 달 목표는 최소 표본을 채운 달만", () => {
  const few = progress(facts(4, 4, 9, 9), AT);
  assert.equal(few.find((g) => g.id === "cherry-cup")?.done, false);
  assert.equal(few.find((g) => g.id === "mint-glass")?.done, false);
});

test("목표 50개, 컵 50종은 이름 · 그림 조합이 모두 다르다", () => {
  assert.equal(GOALS.length, 50);
  assert.equal(new Set(GOALS.map((g) => g.id)).size, 50);
  assert.equal(new Set(GOALS.map((g) => g.cup)).size, 50);
  const arts = GOALS.filter((g) => g.art).map((g) => JSON.stringify(g.art));
  assert.equal(arts.length, 40);
  assert.equal(new Set(arts).size, 40);
  // 몸통 · 손잡이 · 무늬 세 가지가 모두 같은 컵은 없다 (색만 바꾼 컵 금지)
  assert.equal(new Set(GOALS.filter((g) => g.art).map((g) => `${g.art!.shape}${g.art!.handle}${g.art!.pattern}${g.art!.mark ?? ""}`)).size, 40);
  assert.equal(progress(facts(0, 0, 0, 0), AT).length, 50);
});

test("4주 연속: 월요일 시작 주가 끊기지 않아야", () => {
  const w = 7 * DAY;
  assert.equal(bestWeekStreak([AT, AT - w, AT - 2 * w, AT - 3 * w]), 4);
  assert.equal(bestWeekStreak([AT, AT - w, AT - 3 * w, AT - 4 * w]), 2);
  assert.equal(bestWeekStreak([AT, AT - DAY / 2]), 1); // 같은 주 두 번은 한 주
});

test("첫 만점: 6세트 이상 답안지가 전부 채점 · 정답일 때만", () => {
  const sheet = (id: string, size: number, correct: number, graded = size) =>
    Array.from({ length: graded }, (_, i) => ({ questionId: `${id}:${i}`, answeredAt: AT - DAY, graded: true, correct: i < correct, session: id, sessionSize: size }));
  const brass = (answers: Facts["answers"]) => progress({ ...facts(0, 0, 0, 0), answers }, AT).find((g) => g.id === "brass-cup");
  assert.equal(brass(sheet("a", 8, 8))?.done, true);
  assert.equal(brass(sheet("b", 8, 7))?.done, false);
  assert.equal(brass(sheet("c", 8, 7, 7))?.done, false); // 한 세트 채점 안 함
  assert.equal(brass(sheet("d", 4, 4))?.done, false); // 6세트 미만
});

test("누적 정답 30 · 100문제", () => {
  const g = progress(facts(0, 0, 40, 30), AT);
  assert.equal(g.find((x) => x.id === "indigo-yunomi")?.done, true);
  assert.equal(g.find((x) => x.id === "black-bowl")?.text, "30 / 100세트");
});

test("기록을 지워 조건이 안 맞으면 그 컵은 회수, 꾸미기 컵 · 데모는 회수 안 함", () => {
  const f = { ...facts(0, 0, 5, 5), source: "records" as const, attendanceLinked: false };
  const goals = progress(f, AT);
  const r = revocations(goals, ["star-teacup", "dark-roast"], f);
  assert.deepEqual(r, ["star-teacup"]);
  assert.deepEqual(revocations(goals, ["star-teacup"], { ...f, source: "demo" }), []);
});
