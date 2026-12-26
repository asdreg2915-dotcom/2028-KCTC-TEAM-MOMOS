// 바뀐 것만 주고받기 · 기다리는 요청 테스트: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { changed, hold, loaded, markSaved, put, revOf, unsaved, waitChange } from "../src/lib/sync/hub.ts";
import { diff, isEmpty, merge, unsent, type Snapshot } from "../src/lib/sync/merge.ts";

const snap = (o: Record<string, [number, unknown?]>): Snapshot => ({
  records: Object.fromEntries(Object.entries(o).filter(([, v]) => v.length > 1).map(([k, v]) => [k, v[1]])),
  meta: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.length > 1 ? { u: v[0] } : { u: v[0], d: 1 as const }])),
});

test("diff 를 합치면 전부 받은 것과 같다 (수정 · 추가 · 삭제 · 선반 컵 합치기)", () => {
  const a = snap({ "s:1": [1, { v: 1 }], "s:2": [1, { v: 1 }], "s:3": [1, { v: 1 }], "c:p": [1, { owned: [{ id: "x", at: 1 }] }] });
  const b = merge([a, snap({ "s:1": [2, { v: 2 }], "s:2": [2], "s:4": [2, { v: 4 }], "c:p": [1, { owned: [{ id: "y", at: 1 }] }] })]);
  const d = diff(a, b);
  assert.deepEqual([...Object.keys(d.records), ...Object.keys(d.meta).filter((k) => d.meta[k].d)].sort(), ["c:p", "s:1", "s:2", "s:4"]);
  assert.deepEqual(merge([a, d]), b);
  assert.equal(isEmpty(diff(b, b)), true);
});

test("서버가 확인한 뒤 바뀐 것만 보낸다", () => {
  const mine = snap({ "s:1": [3, { v: 3 }], "s:2": [1, { v: 1 }], "s:9": [4] });
  assert.deepEqual(Object.keys(unsent(mine, { "s:1": { u: 2 }, "s:2": { u: 1 } }).meta).sort(), ["s:1", "s:9"]);
  assert.equal(unsent(mine, null), mine);
});

test("다른 기기가 바꾸면 기다리던 요청이 바로 깨어나고, 안 쓴 것만 저장 대상", async () => {
  await hold(async () => ({ docs: [snap({ "s:1": [1, { v: 1 }] })], all: true }));
  assert.equal(loaded(), true);
  const rev = changed();
  const has = revOf(rev)!;
  const t = Date.now();
  const wait = waitChange(has, 5000, new AbortController().signal, async () => {});
  setTimeout(() => put(snap({ "s:2": [2, { v: 2 }] })), 30);
  await wait;
  assert.ok(Date.now() - t < 500);
  const now = put(snap({}));
  assert.deepEqual(Object.keys(diff(has, now).records), ["s:2"]);
  assert.deepEqual(Object.keys(unsaved(now).records), ["s:2"]);
  markSaved(now);
  assert.equal(isEmpty(unsaved(now)), true);
  assert.notEqual(changed(), rev);
});

test("끊거나 시간이 다 되면 멈춘다", async () => {
  const has = revOf(changed())!;
  const c = new AbortController();
  setTimeout(() => c.abort(), 20);
  await waitChange(has, 5000, c.signal, async () => {});
  await waitChange(has, 30, new AbortController().signal, async () => {});
});
