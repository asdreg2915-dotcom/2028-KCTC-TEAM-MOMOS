// 대결 판정 테스트: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { bareProfiles, cupTrades, duelResult, gone, needsClaim } from "../src/lib/duels.ts";
import type { Db, Duel, Session } from "../src/lib/types.ts";

const sheet = (id: string, profileId: string, correct: number, timeMs: number | null, submittedAt = 10): Session => ({
  id, profileId, title: "", date: "2026-12-10", setCount: 8, status: "submitted", roomId: "r",
  sets: Array.from({ length: 8 }, (_, i) => ({ marks: ["o", null, null], pick: 0, answer: i < correct ? 0 : 1 })),
  beans: [], note: "", createdAt: 1, submittedAt, startedAt: 1, untimed: false, timeMs,
});
const duel = (x: Partial<Duel> = {}): Duel => ({ id: "d", roomId: "r", fromId: "a", toId: "b", kind: "steal", stake: "look", status: "accepted", createdAt: 1, ...x });
const db = (sessions: Session[], duels: Duel[]): Db => ({ version: 1, profiles: [], activeProfileId: "a", sessions, plans: [], rsvps: [], rooms: [], duels });

test("많이 맞힌 쪽이 이기고, 같으면 빠른 쪽, 시간도 같으면 무승부", () => {
  assert.equal((duelResult(db([sheet("1", "a", 6, 400), sheet("2", "b", 7, 500)], []), duel()) as { winner: { id: string } }).winner.id, "b");
  assert.equal((duelResult(db([sheet("1", "a", 7, 400), sheet("2", "b", 7, 500)], []), duel()) as { winner: { id: string } }).winner.id, "a");
  assert.equal(duelResult(db([sheet("1", "a", 7, 400), sheet("2", "b", 7, 400)], []), duel()).state, "draw");
});

test("둘 다 채점을 끝내야 결과, 수락 전이면 대기", () => {
  const half = sheet("2", "b", 7, 500);
  half.sets[7].answer = null;
  assert.equal(duelResult(db([sheet("1", "a", 6, 400), half], []), duel()).state, "playing");
  assert.equal(duelResult(db([sheet("1", "a", 6, 400), sheet("2", "b", 7, 500)], []), duel({ status: "pending" })).state, "waiting");
});

test("예전 기록(소품 목록 없음)은 그 뒤 2판을 제출할 때까지 순정", () => {
  const d = duel({ claim: { at: 100, look: true } });
  const base = [sheet("1", "a", 6, 400), sheet("2", "b", 7, 500)];
  assert.equal(bareProfiles(db(base, [d])).get("a")?.plays, 2);
  assert.equal(bareProfiles(db([...base, { ...sheet("3", "a", 5, 1, 200), roomId: "x" }], [d])).get("a")?.plays, 1);
  assert.equal(bareProfiles(db([...base, { ...sheet("3", "a", 5, 1, 200), roomId: "x" }, { ...sheet("4", "a", 5, 1, 300), roomId: "y" }], [d])).has("a"), false);
});

test("컵을 가져가면 진 사람 lost · 이긴 사람 won, 이긴 사람만 보상 받기", () => {
  const d = duel({ stake: "cup", claim: { at: 100, cup: "star-teacup" } });
  const t = cupTrades(db([sheet("1", "a", 8, 400), sheet("2", "b", 7, 500)], [d]));
  assert.ok(t.lost.get("b")?.has("star-teacup"));
  assert.ok(t.won.get("a")?.has("star-teacup"));
  const open = duel({ kind: "wish", stake: undefined });
  const r = duelResult(db([sheet("1", "a", 8, 400), sheet("2", "b", 7, 500)], []), open);
  assert.equal(needsClaim(open, r, "a"), true);
  assert.equal(needsClaim(open, r, "b"), false);
});

test("방이 지워지거나 한 사람이 답안지를 지우면 보상 전 대결은 사라진다", () => {
  const room = { id: "r", hostId: "a", setCount: 8 as const, date: "2026-12-10", createdAt: 1, closedAt: null };
  const both = [sheet("1", "a", 6, 400), sheet("2", "b", 7, 500)];
  const withRoom = (s: Session[], d: Duel) => ({ ...db(s, [d]), rooms: [room] });
  assert.equal(gone(withRoom(both, duel()), duel()), false);
  assert.equal(gone(db(both, [duel()]), duel()), true); // 방 없음
  assert.equal(gone(withRoom([both[0]], duel()), duel()), true); // b 가 답안지를 지움
  // 이미 보상을 받은 대결은 남는다 (가져간 컵 · 착장 기록)
  assert.equal(gone(db(both, []), duel({ claim: { at: 1, cup: "x" } })), false);
});
