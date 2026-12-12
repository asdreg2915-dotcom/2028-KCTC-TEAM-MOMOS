import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { findPath, shoreSegs, STROLLS, strollTown } from "../src/lib/walk/stroll.ts";
import { blockedAt, segDist, startOf, type Town } from "../src/lib/walk/town.ts";

const raw = JSON.parse(readFileSync(new URL("../public/walk/yeongdo.json", import.meta.url), "utf8")) as Town;
const t = strollTown(raw);
const s = STROLLS.yeongdo;

test("영도 산책: 코스 점 · 벤치는 걸을 수 있는 땅, 벤치는 물가(해안선 80단위 안)", () => {
  for (const [x, y] of s.route) assert.equal(blockedAt(t, x, y), false, `${x},${y}`);
  assert.equal(blockedAt(t, s.bench.x, s.bench.y), false);
  assert.ok(shoreSegs(t).some((q) => segDist(s.bench.x, s.bench.y, ...q) < 80));
});

test("영도 산책: 시작 자리에서 벤치까지 탭 한 번으로 갈 길이 있음, 길은 물 위를 지나지 않음", () => {
  const from = startOf(t);
  const path = findPath(t, from, s.bench);
  assert.ok(path.length > 0);
  const end = path[path.length - 1];
  assert.ok(Math.hypot(end[0] - s.bench.x, end[1] - s.bench.y) < 30);
  let at: [number, number] = [from.x, from.y];
  for (const p of path) {
    for (let k = 1; k < 10; k++) assert.equal(blockedAt(t, at[0] + ((p[0] - at[0]) * k) / 10, at[1] + ((p[1] - at[1]) * k) / 10), false);
    at = p;
  }
});

test("영도 산책: 물가 산책로를 막는 건물 없음 · 모모스는 남음 · 원래 지도는 그대로(3D 용)", () => {
  const segs = shoreSegs(t);
  assert.ok(t.bldgs.some((b) => b.k === "momos"));
  assert.ok(t.bldgs.length < raw.bldgs.length);
  for (const b of t.bldgs) if (b.k !== "momos") assert.ok(!segs.some((q) => segDist(b.p[0], b.p[5], ...q) < 60));
  assert.ok(raw.bldgs.length > t.bldgs.length);
});
