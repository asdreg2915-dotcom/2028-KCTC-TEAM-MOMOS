import assert from "node:assert/strict";
import { test } from "node:test";
import { recordGaps } from "../src/lib/audit.ts";
import type { Session } from "../src/lib/types.ts";

const MIN = 60_000;
const s = (id: string, x: Partial<Session>, answers: (0 | null)[] = [0, 0]) =>
  ({ id, profileId: "a", date: "2026-12-01", setCount: 6, status: "submitted", createdAt: 0, startedAt: 0, submittedAt: 5 * MIN, untimed: false, timeMs: 5 * MIN, sets: answers.map((answer) => ({ marks: [], pick: 0, answer })), ...x }) as unknown as Session;

test("3분 넘게 푼 것 중 제출 · 채점이 안 끝난 것만", () => {
  const open = { status: "answering", submittedAt: null, timeMs: null } as Partial<Session>;
  const sessions = [
    s("ok", {}),
    s("ungraded", {}, [null, null]),
    s("partial", {}, [0, null]),
    s("short", { timeMs: 3 * MIN }, [null, null]), // 3분 이하 = 시험
    s("left", open),
    s("left-short", open),
    s("unknown", open), // 마지막으로 바뀐 때를 모름
    s("now", { ...open, startedAt: 96 * MIN }), // 지금 풀이 중
  ];
  const edited: Record<string, number> = { left: 4 * MIN, "left-short": MIN, now: 100 * MIN };
  const got = recordGaps({ sessions, profiles: [{ id: "a", name: "가", createdAt: 0 }] }, (id) => edited[id], 100 * MIN);
  assert.deepEqual(Object.fromEntries(got.map((g) => [g.session.id, g.kind])), { ungraded: "ungraded", partial: "partial", left: "unsubmitted" });
});
