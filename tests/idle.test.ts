import assert from "node:assert/strict";
import { test } from "node:test";
import { liveDuels, REPLY_MS } from "../src/lib/duels.ts";
import { expired, idle, IDLE_MS, roomAlive } from "../src/lib/idle.ts";
import type { Db, Duel, Room, Session } from "../src/lib/types.ts";

const MIN = 60_000;
const s = (x: Partial<Session>) => ({ id: "s", profileId: "a", roomId: "r", status: "answering", submittedAt: null, startedAt: null, untimed: false, createdAt: 0, ...x }) as Session;
const room = { id: "r", createdAt: 0 } as Room;
const duel = (x: Partial<Duel> = {}) => ({ id: "d", roomId: "r", fromId: "a", toId: "b", status: "pending", createdAt: 0, ...x }) as Duel;
const db = (sessions: Session[], duels: Duel[] = []) => ({ sessions, duels, rooms: [room] }) as unknown as Db;

test("열고 5분 안에 시작 안 하면 만료, 시작 · 타이머 없이 · 제출은 그대로", () => {
  assert.equal(IDLE_MS, 5 * MIN);
  assert.equal(idle(s({}), IDLE_MS - 1), false);
  assert.equal(idle(s({}), IDLE_MS), true);
  assert.equal(idle(s({ startedAt: 5 }), IDLE_MS * 9), false);
  assert.equal(idle(s({ untimed: true }), IDLE_MS * 9), false);
  assert.equal(idle(s({ status: "submitted", submittedAt: 9 }), IDLE_MS * 9), false);
});

test("방은 누가 시작했거나 늦게 들어온 사람이 기다리면 살아 있음", () => {
  assert.equal(roomAlive({ sessions: [s({})] }, room, IDLE_MS), false);
  assert.equal(roomAlive({ sessions: [s({}), s({ id: "b", startedAt: 5 })] }, room, IDLE_MS), true);
  assert.equal(roomAlive({ sessions: [s({}), s({ id: "b", createdAt: IDLE_MS - 1 })] }, room, IDLE_MS), true);
});

test("내 것만 5분에 지우고 남의 것은 1시간 뒤, 방은 마지막 답안지일 때만 같이", () => {
  const mine = expired(db([s({})]), "a", IDLE_MS)!;
  assert.deepEqual([[...mine.sessions], [...mine.rooms]], [["s"], ["r"]]);
  assert.equal(expired(db([s({})]), "b", IDLE_MS), null);
  assert.equal(expired(db([s({})]), "b", 60 * MIN)!.sessions.size, 1);
  assert.equal(expired(db([s({}), s({ id: "o", profileId: "b", startedAt: 1 })]), "a", IDLE_MS)!.rooms.size, 0);
});

test("답 없는 대결은 5분에 사라지고 30초 뒤 삭제, 수락한 대결은 그대로", () => {
  const two = [s({ startedAt: 1 }), s({ id: "o", profileId: "b", startedAt: 1 })];
  assert.equal(liveDuels(db(two, [duel()]), REPLY_MS - 1).length, 1);
  assert.equal(liveDuels(db(two, [duel()]), REPLY_MS).length, 0);
  assert.equal(expired(db(two, [duel()]), "b", REPLY_MS), null);
  assert.equal(expired(db(two, [duel()]), "b", REPLY_MS + 30_000)!.duels.size, 1);
  assert.equal(expired(db(two, [duel({ status: "accepted" })]), "b", REPLY_MS * 99), null);
  assert.equal(liveDuels(db(two, [duel({ status: "accepted" })]), REPLY_MS * 9).length, 1);
});
