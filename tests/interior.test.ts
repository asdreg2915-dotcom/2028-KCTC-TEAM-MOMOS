// 영도 로스터리 안: 입구에서 시작해 모든 자리(생두 창고 · 로스팅 · 포장 · 커피 바 · 탁자 · 원두 진열장) 앞까지 걸어갈 수 있다
import assert from "node:assert/strict";
import { test } from "node:test";
import { atDoor, ROASTERY, ROASTERY_TOWN } from "../src/lib/walk/interior.ts";
import { blockedAt, startOf } from "../src/lib/walk/town.ts";

test("입구에서 시작하고, 시작 자리는 나가는 곳 앞이다", () => {
  const s = startOf(ROASTERY_TOWN);
  assert.equal(blockedAt(ROASTERY_TOWN, s.x, s.y), false);
  assert.ok(atDoor(s.x, s.y));
});

test("모든 가구 앞(아래쪽 40단위 안)까지 이어져 걸어갈 수 있다", () => {
  const t = ROASTERY_TOWN;
  const G = 10;
  const cols = Math.floor(t.w / G);
  const rows = Math.floor(t.h / G);
  const seen = new Uint8Array(cols * rows);
  const s = startOf(t);
  const q = [[Math.floor(s.x / G), Math.floor(s.y / G)]];
  seen[q[0][1] * cols + q[0][0]] = 1;
  while (q.length) {
    const [cx, cy] = q.pop() as number[];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cx + dx;
      const y = cy + dy;
      if (x < 0 || y < 0 || x >= cols || y >= rows || seen[y * cols + x] || blockedAt(t, x * G + G / 2, y * G + G / 2)) continue;
      seen[y * cols + x] = 1;
      q.push([x, y]);
    }
  }
  for (const f of ROASTERY.filter((f) => f.label)) {
    let ok = false;
    for (let x = f.x; x < f.x + f.w && !ok; x += G) for (let y = f.y + f.h; y < f.y + f.h + 40 && !ok; y += G) ok = !!seen[Math.floor(y / G) * cols + Math.floor(x / G)];
    assert.ok(ok, `${f.label} 앞에 갈 수 없음`);
  }
});
