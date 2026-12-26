import assert from "node:assert/strict";
import test from "node:test";
import { DUO, duoLine, nextDuo, nextSolo, SOLO } from "../src/lib/walk/babble.ts";
import { Crowded, GONE_MS, KEEP_MS, mergeHeard, validWalker } from "../src/lib/walk/live.ts";

const who = (id: string, x = 10) => validWalker({ id, name: id, level: 3, look: { body: "dark" }, x, y: 20, back: false, ride: "walk", sit: false, say: null, talk: null })!;

test("동시 접속: 같은 장소 사람만 보이고, 장소를 옮기거나 나가거나 소식이 끊기면 사라짐", () => {
  const c = new Crowded();
  assert.deepEqual(c.put("yeongdo", who("a"), 0), []);
  assert.deepEqual(c.put("yeongdo", who("b"), 100).map((w) => w.id), ["a"]);
  assert.deepEqual(c.put("marine", who("a"), 200), []);
  assert.deepEqual(c.put("yeongdo", who("b"), 300), []);
  c.put("yeongdo", who("a"), 400);
  assert.equal(c.put("yeongdo", who("b"), 500).length, 1);
  assert.equal(c.put("yeongdo", who("b"), 401 + GONE_MS).length, 0);
  c.put("yeongdo", who("a"), 9000);
  c.leave("a");
  assert.equal(c.put("yeongdo", who("b"), 9001).length, 0);
});

test("동시 접속: 이상한 값은 버리거나 범위 안으로", () => {
  assert.equal(validWalker(null), null);
  assert.equal(validWalker({ id: "a", name: "가", x: Number.NaN, y: 1 }), null);
  const w = validWalker({ id: "a", name: "가".repeat(50), x: -5, y: 9e9, look: { body: "<b>", hat: "beanie" }, ride: "rocket", say: 9999, talk: { to: "b", script: -3, n: 2 } })!;
  assert.equal(w.name.length, 20);
  assert.equal(w.x, 0);
  assert.equal(w.look.body, "medium");
  assert.equal(w.look.hat, "beanie");
  assert.equal(w.ride, "walk");
  assert.equal(w.say, SOLO.length - 1);
  assert.deepEqual(w.talk, { to: "b", script: 0, n: 2 });
});

test("헛소리: 바로 앞 말을 되풀이하지 않고, 커피 이야기는 커피가 있을 때만, 대본은 이름이 들어가고 끝이 있음", () => {
  for (let i = 0; i < 400; i++) {
    const last = i % SOLO.length;
    assert.notEqual(nextSolo("none", last), last);
    assert.equal(SOLO[nextSolo("none", last)].when, "any");
    assert.notEqual(SOLO[nextSolo("cup", last)].when, "empty");
    assert.notEqual(nextDuo(i % DUO.length), i % DUO.length);
  }
  DUO.forEach((d, k) => {
    assert.ok(d.length >= 3);
    d.forEach((_, n) => assert.ok(!/[{}]/.test(duoLine(k, n, "가람", "나래")!.t)));
    assert.equal(duoLine(k, d.length, "가람", "나래"), null);
  });
  assert.ok([...SOLO.map((s) => s.t), ...DUO.flat()].every((t) => t.length <= 34));
});

test("깜빡임 막기: 한두 번 빠져도 남아 있고, 더 옛 자리는 무시하고, 오래 끊기면 사라짐", () => {
  const seen = new Map();
  const at = (x: number, age: number) => ({ ...who("a", x), age });
  assert.equal(mergeHeard(seen, [at(100, 0)], 1000)[0].x, 100);
  assert.equal(mergeHeard(seen, [], 1350).length, 1);
  assert.equal(mergeHeard(seen, [at(40, 3000)], 1700)[0].x, 100);
  assert.equal(mergeHeard(seen, [at(130, 20)], 2050)[0].x, 130);
  assert.ok(!("age" in mergeHeard(seen, [], 2100)[0]));
  assert.equal(mergeHeard(seen, [], 2031 + KEEP_MS).length, 0);
});
