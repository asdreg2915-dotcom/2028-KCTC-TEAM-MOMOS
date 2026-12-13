import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { findPath, shoreSegs, strollOf } from "../src/lib/walk/stroll.ts";
import { bbox, blockedAt, segDist, startOf, type Town, wet } from "../src/lib/walk/town.ts";

const load = (n: string) => JSON.parse(readFileSync(new URL(`../public/walk/${n}.json`, import.meta.url), "utf8")) as Town;
const t = load("yeongdo-2d");
const s = strollOf(t)!;
const walkable = (path: [number, number][], from: [number, number]) => {
  let at = from;
  for (const p of path) {
    for (let k = 1; k < 10; k++) assert.equal(blockedAt(t, at[0] + ((p[0] - at[0]) * k) / 10, at[1] + ((p[1] - at[1]) * k) / 10), false);
    at = p;
  }
};

test("영도 2D: 납작한 랜드마크 지도 · 모모스 · 실명 랜드마크 넷 · 겹치지 않음", () => {
  assert.equal(t.style, "flat");
  const ids = t.bldgs.map((b) => b.id);
  for (const id of ["momos", "lotte", "police", "homeplus"]) assert.ok(ids.includes(id), id);
  const box = Object.fromEntries(t.bldgs.map((b) => [b.id, bbox(b.p)]));
  // 홈플러스는 모모스 동쪽, 롯데백화점 광복점 · 영도경찰서는 모모스 서쪽
  assert.ok(box.homeplus[0] > box.momos[2]);
  assert.ok(box.lotte[2] < box.momos[0] && box.police[2] < box.momos[0]);
  for (const a of t.bldgs)
    for (const b of t.bldgs) {
      if (a === b) continue;
      const [p, q] = [bbox(a.p), bbox(b.p)];
      assert.ok(p[2] <= q[0] || q[2] <= p[0] || p[3] <= q[1] || q[3] <= p[1], `${a.id}·${b.id}`);
    }
});

test("영도 2D: 시작 = 로스터리 앞 보도(막히지 않음), 코스 점 · 벤치는 걸을 수 있는 땅, 벤치는 물가", () => {
  const st = startOf(t);
  assert.equal(blockedAt(t, st.x, st.y), false);
  const m = bbox(t.bldgs.find((b) => b.id === "momos")!.p);
  assert.ok(Math.hypot(st.x - m[0], st.y - m[3]) < 80 * t.upm);
  for (const [x, y] of s.route) assert.equal(blockedAt(t, x, y), false, `${x},${y}`);
  assert.equal(blockedAt(t, s.bench.x, s.bench.y), false);
  assert.ok(shoreSegs(t).some((q) => segDist(s.bench.x, s.bench.y, ...q) < 15 * t.upm));
});

test("영도 2D: 시작 → 물가 벤치 → 부산대교 착지까지 걸어갈 길이 있고 물을 지나지 않음", () => {
  const st = startOf(t);
  const toBench = findPath(t, st, s.bench);
  assert.ok(toBench.length > 0);
  walkable(toBench, [st.x, st.y]);
  const land = s.route[s.route.length - 1];
  const toLand = findPath(t, s.bench, { x: land[0], y: land[1] });
  assert.ok(toLand.length > 0);
  walkable(toLand, [s.bench.x, s.bench.y]);
});

test("영도 2D: 부산대교는 물 위를 건너고 다리 위는 걸을 수 있음(물에 빠지지 않음)", () => {
  const land = s.route[s.route.length - 1];
  const bridges = t.roads.filter((r) => r.b);
  assert.ok(bridges.length >= 2);
  const near = (r: (typeof bridges)[number]) => Math.min(...r.p.filter((_, i) => !(i % 2)).map((x, i) => Math.hypot(x - land[0], r.p[i * 2 + 1] - land[1])));
  const busan = bridges.sort((a, b) => near(a) - near(b))[0];
  let overWater = 0;
  for (let i = 2; i < busan.p.length; i += 2)
    for (let k = 0; k < 10; k++) {
      const [x, y] = [busan.p[i - 2] + ((busan.p[i] - busan.p[i - 2]) * k) / 10, busan.p[i - 1] + ((busan.p[i + 1] - busan.p[i - 1]) * k) / 10];
      if (wet(t, x, y)) overWater++;
      assert.equal(blockedAt(t, x, y), false, `${x},${y}`);
    }
  assert.ok(overWater > 5);
});

test("영도 2D: 지하철 1호선 남포 · 중앙역은 육지(바다 위 아님), 영도로 넘어가지 않음", () => {
  const mt = t.metro!;
  assert.equal(mt.length, 4);
  const m = bbox(t.bldgs.find((b) => b.id === "momos")!.p);
  for (let i = 0; i < 4; i += 2) {
    assert.equal(wet(t, mt[i], mt[i + 1]), false);
    assert.ok(mt[i] < m[0] - 300 * t.upm);
  }
});

test("영도 3D 는 예전 지도(yeongdo.json) 그대로", () => {
  const raw = load("yeongdo");
  assert.notEqual(raw.style, "flat");
  assert.ok(raw.bldgs.length > t.bldgs.length);
});
