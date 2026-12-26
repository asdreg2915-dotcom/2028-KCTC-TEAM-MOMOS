// 빼앗긴 착장 되찾기 테스트: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { bareProfiles, finished } from "../src/lib/duels.ts";
import { BOX, itemName, itemsOf, lostItems, openQuest, placeItems, SPOTS } from "../src/lib/lost.ts";
import { DEFAULT_LOOK } from "../src/lib/shelf/look.ts";
import type { Db, Duel } from "../src/lib/types.ts";
import { DOOR, ROASTERY_TOWN, ROOM_H } from "../src/lib/walk/interior.ts";
import { blockedAt, startOf } from "../src/lib/walk/town.ts";

const items = itemsOf({ ...DEFAULT_LOOK, hat: "beanie", neck: "scarf", hold: "cup" });
const duel = (x: Partial<Duel> = {}): Duel => ({ id: "d1", roomId: "r", fromId: "a", toId: "b", kind: "steal", stake: "look", status: "accepted", createdAt: 1, claim: { at: 5, look: true, from: "b", items }, ...x });
const db = (duels: Duel[]) => ({ sessions: [], rooms: [], duels }) as unknown as Db;

test("빼앗긴 소품 목록과 이름, 꾸민 게 없으면 상자 하나", () => {
  assert.deepEqual(items, ["hat:beanie", "neck:scarf", "hold:cup"]);
  assert.equal(itemName(items[0]), "니트 비니");
  assert.deepEqual(itemsOf(DEFAULT_LOOK), [BOX]);
  assert.equal(itemName(BOX), "꾸미기 상자");
});

test("다 찾을 때까지만 순정 (세션을 끝내도 안 풀림), 목록에서도 안 사라짐", () => {
  assert.deepEqual(bareProfiles(db([duel()])).get("b"), { items: 3, plays: 0 });
  const some = duel({ found: items.slice(0, 2) });
  assert.deepEqual(lostItems([some], "b"), ["hold:cup"]);
  assert.equal(finished(some, { state: "playing" }, 1e13), false);
  const all = duel({ found: items });
  assert.equal(openQuest(all), false);
  assert.equal(bareProfiles(db([all])).has("b"), false);
  assert.equal(finished(all, { state: "playing" }, 1e13), true);
});

test("자리는 겹치지 않고, 하나 찾아도 나머지 자리는 그대로", () => {
  const a = placeItems([duel()], "b");
  assert.equal(new Set(a.map((x) => x.at.join())).size, 3);
  assert.deepEqual(placeItems([duel({ found: [items[0]] })], "b"), a.slice(1));
  assert.deepEqual(placeItems([duel()], "a"), []);
});

test("모든 자리는 입구에서 걸어갈 수 있고 나가는 문을 막지 않는다", () => {
  const t = ROASTERY_TOWN;
  const G = 10;
  const cols = t.w / G;
  const s = startOf(t);
  const seen = new Set<number>();
  const q: [number, number][] = [[Math.floor(s.x / G), Math.floor(s.y / G)]];
  while (q.length) {
    const [x, y] = q.pop()!;
    if (x < 0 || y < 0 || x >= cols || y >= t.h / G || seen.has(y * cols + x) || blockedAt(t, x * G + 5, y * G + 5)) continue;
    seen.add(y * cols + x);
    q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  for (const [x, y] of SPOTS) {
    assert.ok(seen.has(Math.floor(y / G) * cols + Math.floor(x / G)), `${x},${y} 에 못 감`);
    assert.ok(!(y > ROOM_H - 210 && x > DOOR[0] - 40 && x < DOOR[1] + 40), `${x},${y} 가 문 앞`);
  }
});
