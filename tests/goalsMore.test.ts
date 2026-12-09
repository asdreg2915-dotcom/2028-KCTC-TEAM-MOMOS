// 11~50번째(엉뚱한 것 포함) 목표 판정: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { progress } from "../src/lib/shelf/goals.ts";
import type { Extra, Facts, SessionFact } from "../src/lib/shelf/types.ts";

const sf = (o: Partial<SessionFact> & { picks: (number | null)[]; answers: (number | null)[] }): SessionFact => ({
  id: Math.random().toString(36).slice(2),
  date: "2026-12-07",
  hour: 14,
  setCount: o.picks.length,
  timeMs: 400_000,
  limitMs: o.picks.length * 60_000,
  untimed: false,
  submittedAt: Date.UTC(2026, 11, 7),
  beans: [],
  noteLen: 0,
  marks: { o: o.picks.length, x: 0, t: 0 },
  ...o,
});
const run = (sessions: SessionFact[], more: Partial<Extra> = {}) => {
  const facts: Facts = { source: "records", attendanceLinked: false, opportunities: [], answers: [], extra: { sessions, look: null, placed: 0, teamPlans: 0, rsvpYes: 0, ...more } };
  return Object.fromEntries(progress(facts, Date.UTC(2027, 0, 1)).map((p) => [p.id, p]));
};
const eight = (correct: number, o: Partial<SessionFact> = {}) =>
  sf({ picks: [0, 1, 2, 0, 1, 2, 0, 1], answers: [0, 1, 2, 0, 1, 2, 0, 1].map((a, i) => (i < correct ? a : (a + 1) % 3)), ...o });

test("럭키 세븐: 8세트에서 딱 7개", () => {
  assert.equal(run([eight(7)])["lucky-seven"].done, true);
  assert.equal(run([eight(8)])["lucky-seven"].done, false);
});

test("지그재그 · 바닥부터 · 8세트 만점", () => {
  const r = run([eight(8), eight(0)]);
  assert.equal(r.zigzag.done, true);
  assert.equal(r["zero-hero"].done, true);
  assert.equal(r["perfect-eight"].done, true);
});

test("시간: 번개(4:00 안) · 버저비터(남은 10초) · 4분 44초 · 타이머 없이 기록은 시간 목표에서 빠짐", () => {
  const r = run([eight(5, { timeMs: 239_000 }), eight(5, { timeMs: 475_000 }), eight(5, { timeMs: 284_500 })]);
  assert.equal(r["speed-eight"].done, true);
  assert.equal(r.buzzer.done, true);
  assert.equal(r["time-444"].done, true);
  assert.equal(run([eight(5, { timeMs: 200_000, untimed: true })])["speed-eight"].done, false);
});

test("습관: 3일 연속 · 새벽 · 올빼미 · 13일의 금요일 · 크리스마스", () => {
  const r = run([
    eight(4, { date: "2026-11-13", hour: 6 }), // 금요일
    eight(4, { date: "2026-11-14", hour: 23 }),
    eight(4, { date: "2026-11-15" }),
    eight(4, { date: "2026-12-25" }),
  ]);
  assert.equal(r["streak-3"].done, true);
  assert.equal(r["streak-7"].text, "3 / 7일");
  assert.equal(r["early-bird"].done, true);
  assert.equal(r["night-owl"].done, true);
  assert.equal(r.fri13.done, true);
  assert.equal(r.christmas.done, true);
});

test("꾸미기 · 선반 · 일정 · 원두(대소문자·공백 무시)", () => {
  const r = run([eight(4, { beans: ["케냐", " 케냐", "Ethiopia", "ethiopia", "콜롬비아", "과테말라", "브라질"] })], { look: { filled: 6, body: "dark" }, placed: 6, teamPlans: 3, rsvpYes: 2 });
  assert.equal(r["full-dress"].done, true);
  assert.equal(r["dark-roast"].done, true);
  assert.equal(r["shelf-full"].done, true);
  assert.equal(r["team-plan"].done, true);
  assert.equal(r["rsvp-10"].text, "2 / 10번");
  assert.equal(r["beans-5"].done, true);
});

test("기록 요약이 없으면(데모) 새 목표는 모두 0", () => {
  const facts: Facts = { source: "demo", attendanceLinked: true, opportunities: [], answers: [] };
  const rows = progress(facts, Date.UTC(2027, 0, 1)).slice(10);
  assert.equal(rows.length, 40);
  assert.ok(rows.every((r) => !r.done));
});
