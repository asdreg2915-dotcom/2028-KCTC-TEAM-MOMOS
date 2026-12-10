// 레벨 · 스푼 배치: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { gradeFor, LEVEL_AT, levelOf, spoonOf } from "../src/lib/progress.ts";
import type { Session } from "../src/lib/types.ts";

test("레벨: 1에서 시작, 400판에 100 (만렙), 늘 한 판 이상씩", () => {
  assert.equal(levelOf(0).level, 1);
  assert.equal(levelOf(1).level, 2);
  assert.equal(levelOf(399).level, 99);
  assert.equal(levelOf(400).level, 100);
  assert.equal(levelOf(1000).level, 100);
  assert.equal(levelOf(400).left, 0);
  for (let l = 2; l <= 100; l++) assert.ok(LEVEL_AT[l] > LEVEL_AT[l - 1]);
  const mid = levelOf(LEVEL_AT[50] + 1);
  assert.equal(mid.level, 50);
  assert.equal(mid.left, LEVEL_AT[51] - LEVEL_AT[50] - 1);
});

test("스푼 기준: 평균 · 만점 횟수 · 만점 연속", () => {
  const P = (n: number) => Array(5).fill(n === 100);
  assert.equal(gradeFor([50, 50, 50, 50, 50], P(0)), 0);
  assert.equal(gradeFor([62.5, 62.5, 62.5, 62.5, 62.5], P(0)), 1);
  assert.equal(gradeFor([75, 75, 75, 75, 75], P(0)), 2);
  assert.equal(gradeFor([87.5, 87.5, 87.5, 87.5, 87.5], P(0)), 2); // 만점 없으면 다이아 아님
  assert.equal(gradeFor([100, 87.5, 87.5, 75, 87.5], [true, false, false, false, false]), 3);
  assert.equal(gradeFor([100, 100, 87.5, 100, 100], [true, true, false, true, true]), 3); // 95% 넘어도 3연속 없음
  assert.equal(gradeFor([87.5, 100, 100, 100, 100], [false, true, true, true, true]), 4);
});

const set = (ok: boolean) => ({ marks: ["o", null, null], pick: 0, answer: ok ? 0 : 1 }) as unknown as Session["sets"][number];
const sess = (i: number, correct: number, graded = true): Session =>
  ({ id: `s${i}`, profileId: "a", title: "", date: "2026-12-01", setCount: 8, status: "submitted", sets: Array.from({ length: 8 }, (_, k) => (graded ? set(k < correct) : { ...set(true), answer: null })), beans: [], note: "", createdAt: i, submittedAt: i, startedAt: null, untimed: true, timeMs: null }) as Session;

test("배치는 채점 끝난 5판마다, 그 5판 평균으로", () => {
  const list = [6, 6, 6, 6, 6, 8, 8, 8, 7, 8, 5].map((c, i) => sess(i, c));
  list.push(sess(99, 8, false)); // 채점 전 → 안 셈
  const s = spoonOf(list, "a");
  assert.equal(s.graded, 11);
  assert.equal(s.placements.length, 2);
  assert.equal(s.placements[0].grade, 2);
  assert.equal(s.placements[1].avg, 97.5);
  assert.equal(s.placements[1].grade, 4);
  assert.equal(s.left, 4);
});
