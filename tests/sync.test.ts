// 팀 저장 병합 규칙 테스트: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { merge, mergeShelf, stamp, validSnapshot } from "../src/lib/sync/merge.ts";
import { dbRecords, toDb } from "../src/lib/sync/records.ts";

test("기기마다 다른 기록은 모두 합친다", () => {
  const a = { records: { "s:1": { id: "1" } }, meta: { "s:1": { u: 1 } } };
  const b = { records: { "s:2": { id: "2" } }, meta: { "s:2": { u: 2 } } };
  assert.deepEqual(Object.keys(merge([a, b]).records).sort(), ["s:1", "s:2"]);
});

test("같은 기록은 나중에 고친 쪽이 이긴다", () => {
  const a = { records: { "s:1": { note: "옛" } }, meta: { "s:1": { u: 1 } } };
  const b = { records: { "s:1": { note: "새" } }, meta: { "s:1": { u: 5 } } };
  assert.deepEqual(merge([a, b]).records["s:1"], { note: "새" });
  assert.deepEqual(merge([b, a]).records["s:1"], { note: "새" });
});

test("지운 기록은 다른 기기에서 되살아나지 않는다, 지운 뒤 다시 고치면 남는다", () => {
  const kept = { records: { "s:1": { id: "1" } }, meta: { "s:1": { u: 3 } } };
  const gone = { records: {}, meta: { "s:1": { u: 4, d: 1 as const } } };
  const m = merge([kept, gone]);
  assert.equal("s:1" in m.records, false);
  assert.deepEqual(m.meta["s:1"], { u: 4, d: 1 });
  const edited = { records: { "s:1": { id: "1" } }, meta: { "s:1": { u: 9 } } };
  assert.equal("s:1" in merge([gone, edited]).records, true);
});

test("받은 컵은 어느 기기에서든 빠지지 않는다", () => {
  const a = { records: { "c:p1": { owned: [{ id: "star-teacup", at: 5 }], slots: [] } }, meta: { "c:p1": { u: 9 } } };
  const b = { records: { "c:p1": { owned: [{ id: "petal-mug", at: 3 }, { id: "star-teacup", at: 2 }], slots: ["petal-mug"] } }, meta: { "c:p1": { u: 1 } } };
  const c = merge([a, b]).records["c:p1"] as { owned: { id: string; at: number }[]; slots: string[] };
  assert.deepEqual(c.owned, [{ id: "star-teacup", at: 2 }, { id: "petal-mug", at: 3 }]);
  assert.deepEqual(c.slots, []);
});

test("바뀐 기록에만 시각을 찍고, 없어진 기록은 삭제 표시", () => {
  const m = stamp({ "s:keep": { u: 1 } }, { "s:keep": { a: 1 }, "s:edit": { a: 1 }, "s:del": {} }, { "s:keep": { a: 1 }, "s:edit": { a: 2 }, "s:new": {} }, 100);
  assert.deepEqual(m, { "s:keep": { u: 1 }, "s:edit": { u: 100 }, "s:new": { u: 100 }, "s:del": { u: 100, d: 1 } });
});

test("서버는 모르는 키 · 형식을 버린다", () => {
  const v = validSnapshot({ records: { "s:1": { id: "1" }, "evil key": {}, "s:2": "x" }, meta: { "s:1": { u: 1 }, "s:3": { u: "x" } } });
  assert.deepEqual(v, { records: { "s:1": { id: "1" } }, meta: { "s:1": { u: 1 } } });
  assert.equal(validSnapshot(null), null);
});

test("서버는 모든 기록 종류(방 m: · 대결 v: 포함)를 받는다", () => {
  const keys = ["p:1", "s:1", "n:1", "r:1:2", "m:1", "v:1", "l:1", "c:1", "settings"];
  const v = validSnapshot({ records: Object.fromEntries(keys.map((k) => [k, { id: k }])), meta: {} });
  assert.deepEqual(Object.keys(v!.records).sort(), [...keys].sort());
});

test("받아 적을 때 지금 쓰는 프로필은 이 기기 것을 지킨다", () => {
  const db = { version: 1 as const, profiles: [{ id: "a", name: "가", createdAt: 1 }, { id: "b", name: "나", createdAt: 2 }], activeProfileId: "b", sessions: [], plans: [], rsvps: [], rooms: [], duels: [] };
  const back = toDb(dbRecords(db), { ...db, profiles: [] });
  assert.equal(back.activeProfileId, "b");
  assert.deepEqual(back.profiles.map((p) => p.id), ["a", "b"]);
});

test("선반: 회수 표시보다 먼저 받은 컵은 다른 기기에 남아 있어도 빠지고, 회수 뒤 다시 받으면 들어온다", () => {
  const old = { owned: [{ id: "a", at: 1 }, { id: "b", at: 1 }], slots: ["a", "b", null] };
  const cut = { owned: [{ id: "b", at: 1 }], revoked: [{ id: "a", at: 5 }], slots: [null, "b", null] };
  const m = mergeShelf([old, cut], old);
  assert.deepEqual(m.owned?.map((c) => c.id), ["b"]);
  assert.deepEqual(m.slots, [null, "b", null]);
  const again = { owned: [{ id: "a", at: 9 }, { id: "b", at: 1 }], revoked: [{ id: "a", at: 5 }] };
  assert.deepEqual(mergeShelf([old, cut, again], again).owned?.map((c) => c.id).sort(), ["a", "b"]);
});
