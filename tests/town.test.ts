// 실물 지도 산책: 부딪힘(건물 · 물 · 다리) · 미끄러지기 · 모든 장소 데이터가 걸을 만한지
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { WALK_PLACES } from "../src/lib/walk/places.ts";
import { blockedAt, startOf, type Town, townStep } from "../src/lib/walk/town.ts";

const tiny: Town = {
  id: "t",
  w: 400,
  h: 400,
  upm: 6,
  start: [50, 300],
  areas: [{ k: "water", p: [0, 0, 400, 0, 400, 100, 0, 100] }],
  roads: [{ k: "road", w: 40, p: [200, 0, 200, 160], b: 1 }],
  bldgs: [{ p: [100, 200, 200, 200, 200, 260, 100, 260], lv: 2, k: "house" }],
  trees: [],
  props: [],
  labels: [],
  src: "test",
};

test("물 · 건물 · 그림 밖은 막히고, 물 위 다리(길)는 걷는다", () => {
  assert.equal(blockedAt(tiny, 50, 50), true);
  assert.equal(blockedAt(tiny, 200, 50), false);
  assert.equal(blockedAt(tiny, 150, 230), true);
  assert.equal(blockedAt(tiny, 150, 330), false);
  assert.equal(blockedAt(tiny, 2, 300), true);
});

test("막히면 벽을 따라 미끄러진다", () => {
  assert.deepEqual(townStep(tiny, { x: 50, y: 120 }, 10, -40), { x: 60, y: 120 });
});

test("시작 자리가 막혀 있으면 가장 가까운 걸을 수 있는 곳으로", () => {
  const s = startOf({ ...tiny, start: [150, 230] });
  assert.equal(blockedAt(tiny, s.x, s.y), false);
});

for (const place of WALK_PLACES) {
  test(`${place.name}: 데이터가 있고, 시작 자리에서 막히지 않은 땅의 60% 넘게 이어져 걸어 다닐 수 있다`, () => {
    const t: Town = JSON.parse(readFileSync(new URL(`../public/walk/${place.id}.json`, import.meta.url), "utf8"));
    assert.ok(t.bldgs.length > 10 && t.roads.length > 10, "건물 · 길이 너무 적음");
    assert.match(t.src, /OpenStreetMap/);
    const s = startOf(t);
    assert.equal(blockedAt(t, s.x, s.y), false);
    const G = 12; // 2m 칸: 좁은 보행교(2.5m)도 이어지게
    const cols = Math.floor(t.w / G);
    const rows = Math.floor(t.h / G);
    const seen = new Uint8Array(cols * rows);
    const q = [[Math.floor(s.x / G), Math.floor(s.y / G)]];
    seen[q[0][1] * cols + q[0][0]] = 1;
    let n = 0;
    while (q.length) {
      const [cx, cy] = q.pop() as number[];
      n++;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= cols || y >= rows || seen[y * cols + x]) continue;
        if (blockedAt(t, x * G + G / 2, y * G + G / 2)) continue;
        seen[y * cols + x] = 1;
        q.push([x, y]);
      }
    }
    let free = 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (!blockedAt(t, x * G + G / 2, y * G + G / 2)) free++;
    assert.ok(n / (cols * rows) > 0.2, `걸을 수 있는 곳 ${Math.round((n / (cols * rows)) * 100)}%`);
    assert.ok(n / free > 0.6, `막히지 않은 땅 중 이어진 곳 ${Math.round((n / free) * 100)}%`);
  });
}

test("서버의 장소 범위(areas.ts)가 데이터 만들기 범위(osm-places.mjs)와 같다", async () => {
  const { WALK_AREAS } = await import("../src/lib/walk/areas.ts");
  const { AREAS } = await import("../scripts/osm-places.mjs");
  assert.deepEqual(WALK_AREAS.map((a) => ({ ...a })), AREAS);
});

test("건물 종류가 정해진 것만 쓰이고, 동네마다 여러 종류(아파트 · 주택 · 상가 등)로 나뉜다", () => {
  const KINDS = ["momos", "house", "villa", "apt", "tower", "shop", "factory", "shed", "church", "temple", "civic", "roof", "box"];
  for (const place of WALK_PLACES) {
    const t: Town = JSON.parse(readFileSync(new URL(`../public/walk/${place.id}.json`, import.meta.url), "utf8"));
    const kinds = new Set(t.bldgs.map((b) => b.k));
    for (const k of kinds) assert.ok(KINDS.includes(k), `${place.name}: 모르는 종류 ${k}`);
    assert.ok(kinds.size >= 4, `${place.name}: 종류 ${[...kinds].join(", ")}`);
  }
});
