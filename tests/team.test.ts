// 팀 통계 묶음 테스트: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { teamRanking, teamSessions } from "../src/lib/team.ts";
import type { Session } from "../src/lib/types.ts";

const set = (pick: number, answer: number | null) => ({ marks: ["", "", ""], pick, answer, note: "" }) as unknown as Session["sets"][number];
const s = (id: string, profileId: string, date: string, picks: [number, number | null][], timeMs: number | null = null, status = "submitted"): Session =>
  ({ id, profileId, title: "", date, setCount: picks.length, status, sets: picks.map(([p, a]) => set(p, a)), beans: ["에티오피아"], note: `${profileId} 메모`, createdAt: 1, submittedAt: 2, startedAt: 1, untimed: false, timeMs }) as Session;
const profiles = [
  { id: "a", name: "한빈", createdAt: 1 },
  { id: "b", name: "종요", createdAt: 2 },
];

test("같은 날 같은 세트 수끼리 묶고 많이 맞힌 순 · 같으면 빠른 순", () => {
  const list = teamSessions(
    [
      s("1", "a", "2026-12-01", [[0, 0], [1, 2]], 300000),
      s("2", "b", "2026-12-01", [[0, 0], [1, 2]], 200000),
      s("3", "b", "2026-12-02", [[0, 0], [1, 1]]),
      s("4", "a", "2026-12-02", [[0, null], [1, null]]), // 채점 전 → 빠짐
      s("5", "a", "2026-12-02", [[0, 0], [0, 0]], null, "answering"), // 제출 전 → 빠짐
    ],
    profiles,
  );
  assert.equal(list.length, 2);
  assert.equal(list[0].date, "2026-12-02");
  assert.deepEqual(list[1].rows.map((r) => r.name), ["종요", "한빈"]);
  assert.equal(list[1].rate, 50);
});

test("사람별 정답률 순위", () => {
  const r = teamRanking([s("1", "a", "2026-12-01", [[0, 0], [1, 2]]), s("2", "b", "2026-12-01", [[0, 0], [1, 1]])], profiles);
  assert.deepEqual(r.map((x) => [x.profile.name, x.rate]), [["종요", 100], ["한빈", 50]]);
});

test("세션 방(roomId)이 있으면 날짜가 아니라 방으로 묶는다", () => {
  const r = (x: Session, roomId?: string) => ({ ...x, roomId });
  const list = teamSessions(
    [
      r(s("1", "a", "2026-12-03", [[0, 0], [1, 1]], 100000), "R1"),
      r(s("2", "b", "2026-12-03", [[0, 0], [1, 2]], 90000), "R1"),
      r(s("3", "a", "2026-12-03", [[0, 0], [1, 2]]), "R2"),
      s("4", "b", "2026-12-03", [[0, 0], [1, 1]]), // 방 없는 예전 기록
    ],
    profiles,
  );
  assert.equal(list.length, 3);
  const r1 = list.find((g) => g.key === "room:R1")!;
  assert.equal(r1.room, true);
  assert.deepEqual(r1.rows.map((x) => x.name), ["한빈", "종요"]);
  assert.equal(list.find((g) => !g.room)!.rows.length, 1);
});
