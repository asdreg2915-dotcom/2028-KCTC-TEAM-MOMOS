// 그림 지도(산책): 부딪힘 · 미끄러지기 · 앞뒤 가림 · 모든 지도가 걸을 만한지
import assert from "node:assert/strict";
import { test } from "node:test";
import { WORLDS } from "../src/lib/walk/maps/index.ts";
import { WALK_PLACES } from "../src/lib/walk/places.ts";
import { blocked, camera, frontIndex, sortObjs, step, type World } from "../src/lib/walk/world.ts";

const tiny: World = {
  id: "t",
  w: 400,
  h: 400,
  base: "x",
  areas: [{ x: 0, y: 0, w: 400, h: 100, fill: "w", kind: "water" }, { x: 180, y: 0, w: 40, h: 100, fill: "p", kind: "walk" }],
  objs: [{ t: "bldg", x: 100, y: 200, w: 100, d: 40, tall: 40, roof: "r", wall: "w" }],
  labels: [],
  start: { x: 50, y: 300 },
};

test("물 · 건물 · 그림 밖은 막히고, 다리는 물 위라도 걷는다", () => {
  assert.equal(blocked(tiny, 50, 50), true);
  assert.equal(blocked(tiny, 200, 50), false);
  assert.equal(blocked(tiny, 150, 250), true);
  assert.equal(blocked(tiny, 150, 330), false);
  assert.equal(blocked(tiny, 2, 300), true);
});

test("막히면 벽을 따라 미끄러진다", () => {
  const p = step(tiny, { x: 50, y: 120 }, 10, -40);
  assert.deepEqual(p, { x: 60, y: 120 });
});

test("발이 건물 바닥선보다 위(북쪽)면 건물이 앞에 그려진다", () => {
  const s = sortObjs(tiny.objs);
  assert.equal(frontIndex(s, 150), 0);
  assert.equal(frontIndex(s, 300), 1);
});

test("카메라는 그림 밖을 보여 주지 않는다", () => {
  assert.deepEqual(camera(tiny, { x: 10, y: 10 }, 200, 200), { x: 0, y: 0 });
  assert.deepEqual(camera(tiny, { x: 390, y: 390 }, 200, 200), { x: 200, y: 200 });
});

test("장소마다 그림 지도가 있고, 시작 자리에서 넓게 걸어 다닐 수 있다", () => {
  for (const p of WALK_PLACES) {
    const w = WORLDS[p.id];
    assert.ok(w, `${p.id} 지도 없음`);
    assert.equal(blocked(w, w.start.x, w.start.y), false, `${p.id} 시작 자리가 막힘`);
    // 20단위 격자로 시작 자리에서 갈 수 있는 칸 세기
    const G = 20;
    const seen = new Set<string>();
    const q = [[Math.round(w.start.x / G), Math.round(w.start.y / G)]];
    while (q.length) {
      const [i, j] = q.pop()!;
      const k = `${i},${j}`;
      if (seen.has(k) || blocked(w, i * G, j * G)) continue;
      seen.add(k);
      q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
    }
    const share = seen.size / ((w.w / G) * (w.h / G));
    assert.ok(share > 0.3, `${p.id} 걸을 수 있는 곳이 ${Math.round(share * 100)}%뿐`);
  }
});
