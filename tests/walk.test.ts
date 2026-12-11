// 캐릭터 산책: 보는 방향에 가장 가까운 길 고르기
import assert from "node:assert/strict";
import { test } from "node:test";
import { nextLink } from "../src/lib/walk/places.ts";

test("보는 방향에 가장 가까운 길로 (360도 넘어가는 각도 포함)", () => {
  const links = [{ heading: 10, pano: "a" }, { heading: 190, pano: "b" }];
  assert.equal(nextLink(links, 350)?.pano, "a");
  assert.equal(nextLink(links, 170)?.pano, "b");
  assert.equal(nextLink([], 0), null);
});
