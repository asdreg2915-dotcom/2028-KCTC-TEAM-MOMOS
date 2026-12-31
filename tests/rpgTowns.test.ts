import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { benchesOf, seatOf } from "../src/components/walk/town/flat/benches.ts";
import { findPath, shoreSegs } from "../src/lib/walk/stroll.ts";
import { bbox, blockedAt, segDist, startOf, type Town, wet } from "../src/lib/walk/town.ts";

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

for (const id of ["bukhang", "oncheoncheon"])
  test(`${id} 2D: 산책 코스는 물가를 따라 이어지고 끝 벤치까지 걸어가 앉을 수 있음`, () => {
    const t = load(id);
    const s = t.stroll!;
    const st = startOf(t);
    const last = s.route.at(-1)!;
    s.route.slice(1).forEach((q, i) => {
      const p = s.route[i];
      for (let k = 0; k <= 20; k++) assert.equal(blockedAt(t, p[0] + ((q[0] - p[0]) * k) / 20, p[1] + ((q[1] - p[1]) * k) / 20), false, `${p} → ${q}`);
    });
    assert.ok(shoreSegs(t).some((q) => segDist(...last, ...q) < 20 * t.upm));
    const b = benchesOf(t)[0];
    const seat = seatOf(b, []);
    assert.equal(blockedAt(t, seat.x, seat.y), false);
    assert.ok(findPath(t, st, { x: b.x, y: b.y + 14 }).length > 0);
  });

for (const id of IDS.filter((q) => q !== "yeongdo"))
  test(`${id} 2D: 마당(텃밭 · 울타리 · 우물)은 건물 · 물과 겹치지 않고, 울타리 · 우물은 지나갈 수 없음`, () => {
    const t = load(id);
    const yard = t.props.filter((q) => q.k === "garden" || q.k === "fence" || q.k === "well");
    assert.ok(yard.some((q) => q.k === "garden") && yard.some((q) => q.k === "well"));
    for (const q of yard) {
      const [w, y0, y1] = q.k === "garden" ? [56, q.y, q.y + 66] : [q.k === "fence" ? 62 : 32, q.y - 20, q.y];
      for (const b of t.bldgs.map((o) => bbox(o.p))) assert.ok(q.x + w <= b[0] || q.x - w >= b[2] || y1 <= b[1] || y0 >= b[3], `${q.k} ${q.x},${q.y}`);
      assert.equal(wet(t, q.x, q.y), false);
      if (q.k !== "garden") assert.equal(blockedAt(t, q.x, q.y - 4), true);
    }
  });
