import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { benchesOf, seatOf } from "../src/components/walk/town/flat/benches.ts";
import { findPath, shoreSegs, strollOf } from "../src/lib/walk/stroll.ts";
import { bbox, blockedAt, inPoly, segDist, startOf, type Town, wet } from "../src/lib/walk/town.ts";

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

const artTop = (b: Town["bldgs"][number]) => {
  const [x0, y0, x1, y1] = bbox(b.p);
  if (b.id === "momos") return y1 - ((x1 - x0) * 174) / 309;
  const u = b.u ?? 1;
  const wall = b.k === "house" ? 50 + (b.lv - 1) * 22 : b.k === "shop" ? 52 + (b.lv - 1) * 26 : b.k === "villa" ? 34 + b.lv * 26 : 64;
  return y1 - wall * u - (y1 - y0) * (b.k === "house" || b.k === "civic" ? 0.7 : 0.5);
};

test("영도 2D: 로스터리 둘레 몇 골목 · 건물 그림(지붕까지)이 서로 · 큰길 · 바다와 겹치지 않음", () => {
  assert.equal(t.style, "flat");
  assert.ok(t.w <= 3200 && t.h <= 3800);
  assert.ok(t.bldgs.some((b) => b.id === "momos"));
  const box = t.bldgs.map((b) => [bbox(b.p)[0], artTop(b), bbox(b.p)[2], bbox(b.p)[3]]);
  const major = t.roads.find((r) => r.k === "major")!;
  box.forEach((p, i) => {
    for (const q of box.slice(i + 1)) assert.ok(p[2] <= q[0] || q[2] <= p[0] || p[3] <= q[1] || q[3] <= p[1], `${p} · ${q}`);
    for (let x = p[0]; x <= p[2]; x += 20)
      for (const y of [p[1], p[3]]) {
        assert.equal(wet(t, x, y), false);
        for (let k = 0; k + 3 < major.p.length; k += 2) assert.ok(segDist(x, y, major.p[k], major.p[k + 1], major.p[k + 2], major.p[k + 3]) > major.w / 2, `큰길 위 ${x},${y}`);
      }
  });
});

test("영도 2D: 큰길 · 골목은 지도 밖까지 이어지거나 다른 길 · 데크 · 마당에 닿아 끊긴 끝이 없음", () => {
  const areas = t.areas.filter((a) => a.k === "deck" || a.k === "pave");
  t.roads.forEach((r, i) => {
    for (const [x, y] of [[r.p[0], r.p[1]], [r.p.at(-2)!, r.p.at(-1)!]]) {
      const out = x < 0 || y < 0 || x > t.w || y > t.h;
      const meets = t.roads.some((q, j) => j !== i && q.p.some((_, k) => k % 2 === 0 && k + 3 < q.p.length && segDist(x, y, q.p[k], q.p[k + 1], q.p[k + 2], q.p[k + 3]) < q.w / 2));
      assert.ok(out || meets || areas.some((a) => inPoly(a.p, x, y)), `${i}번 길 끝 ${x},${y}`);
    }
  });
});

test("영도 2D: 시작 → 벤치까지 걸어갈 길이 있고, 벤치는 모두 물가 데크 위 · 앉는 자리는 디딜 수 있음", () => {
  const st = startOf(t);
  assert.equal(blockedAt(t, st.x, st.y), false);
  for (const p of s.route) assert.equal(blockedAt(t, p[0], p[1]), false, `${p}`);
  const deck = t.areas.find((a) => a.k === "deck")!;
  for (const b of benchesOf(t)) {
    assert.ok(inPoly(deck.p, b.x, b.y));
    assert.ok(shoreSegs(t).some((q) => segDist(b.x, b.y, ...q) < 30 * t.upm));
    const a = seatOf(b, []);
    assert.equal(blockedAt(t, a.x, a.y), false);
    assert.notEqual(seatOf(b, [a]).x, a.x);
    const way = findPath(t, st, { x: b.x, y: b.y + 14 });
    assert.ok(way.length > 0);
    walkable(way, [st.x, st.y]);
  }
});

test("영도 3D 는 예전 지도(yeongdo.json) 그대로", () => {
  const raw = load("yeongdo");
  assert.notEqual(raw.style, "flat");
  assert.ok(raw.bldgs.length > t.bldgs.length);
});
