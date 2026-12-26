import assert from "node:assert/strict";
import { test } from "node:test";
import { idle, IDLE_MS, roomAlive } from "../src/lib/idle.ts";
import type { Room, Session } from "../src/lib/types.ts";

const s = (x: Partial<Session>) => ({ id: "s", roomId: "r", status: "answering", submittedAt: null, startedAt: null, untimed: false, createdAt: 0, ...x }) as Session;
const room = { id: "r", createdAt: 0 } as Room;

test("열고 10분 안에 시작 안 하면 숨김, 시작 · 타이머 없이 · 제출은 그대로", () => {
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
