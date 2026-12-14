import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { findPath } from "../src/lib/walk/stroll.ts";
import { bbox, blockedAt, startOf, type Town, wet } from "../src/lib/walk/town.ts";

// 2D 산책 지도(귀여운 MMORPG 풍): 모든 장소가 만들어 넣은 동네 + 실제 자연 랜드마크(바다 · 천 · 다리 · 부두)
const IDS = ["yeongdo", "oncheonjang", "marine", "domoheon", "bukhang", "oncheoncheon"];
const load = (id: string) => JSON.parse(readFileSync(new URL(`../public/walk/${id}-2d.json`, import.meta.url), "utf8")) as Town;

for (const id of IDS) {
  const t = load(id);
  test(`${id} 2D: 동네 이름 · 건물 여러 종류 · 건물끼리 안 겹치고 물 위에 안 섬`, () => {
    assert.equal(t.style, "flat");
    assert.ok(t.region);
    const kinds = new Set(t.bldgs.map((b) => b.k));
    for (const k of ["house", "villa", "shop"]) assert.ok(kinds.has(k as never), `${id} ${k}`);
    assert.ok(t.bldgs.length > 20);
    const boxes = t.bldgs.map((b) => bbox(b.p));
    boxes.forEach((p, i) => {
      for (let j = i + 1; j < boxes.length; j++) {
        const q = boxes[j];
        assert.ok(p[2] <= q[0] || q[2] <= p[0] || p[3] <= q[1] || q[3] <= p[1], `${id} 겹침 ${i}·${j}`);
      }
      assert.equal(wet(t, (p[0] + p[2]) / 2, (p[1] + p[3]) / 2), false, `${id} 물 위 건물 ${i}`);
    });
  });
  test(`${id} 2D: 시작 자리는 디딜 수 있고, 먼 건물 앞까지 걸어갈 길이 있음`, () => {
    const st = startOf(t);
    assert.equal(blockedAt(t, st.x, st.y), false);
    const far = t.bldgs.map((b) => bbox(b.p)).sort((a, b) => Math.hypot(b[0] - st.x, b[3] - st.y) - Math.hypot(a[0] - st.x, a[3] - st.y));
    const goal = far.map((b) => ({ x: (b[0] + b[2]) / 2, y: b[3] + 40 })).find((g) => !blockedAt(t, g.x, g.y) && Math.hypot(g.x - st.x, g.y - st.y) < 1600);
    assert.ok(goal, `${id} 목표`);
    assert.ok(findPath(t, st, goal!).length > 0, `${id} 길`);
  });
  test(`${id} 2D: 다리는 물 위를 지나도 걸을 수 있음`, () => {
    for (const r of t.roads.filter((x) => x.b && x.k !== "foot"))
      for (let i = 2; i < r.p.length; i += 2)
        for (let k = 1; k < 10; k++) {
          const [x, y] = [r.p[i - 2] + ((r.p[i] - r.p[i - 2]) * k) / 10, r.p[i - 1] + ((r.p[i + 1] - r.p[i - 1]) * k) / 10];
          if (x > 40 && y > 40 && x < t.w - 40 && y < t.h - 40) assert.equal(blockedAt(t, x, y), false, `${id} 다리 ${x},${y}`);
        }
  });
}
