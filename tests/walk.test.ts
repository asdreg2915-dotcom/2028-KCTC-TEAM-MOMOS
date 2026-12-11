// 캐릭터 산책: 보는 방향으로 m 미터 앞 좌표
import assert from "node:assert/strict";
import { test } from "node:test";
import { ahead } from "../src/lib/walk/places.ts";

test("북쪽(0)은 위도만, 동쪽(90)은 경도만 늘어난다 · 거리는 m 단위", () => {
  const n = ahead(35.1, 129.0, 0, 111.32);
  assert.ok(Math.abs(n.lat - 35.101) < 1e-9 && Math.abs(n.lng - 129.0) < 1e-9);
  const e = ahead(35.1, 129.0, 90, 100);
  assert.ok(Math.abs(e.lat - 35.1) < 1e-9 && e.lng > 129.0);
  const back = ahead(e.lat, e.lng, 270, 100);
  assert.ok(Math.abs(back.lng - 129.0) < 1e-6);
});
