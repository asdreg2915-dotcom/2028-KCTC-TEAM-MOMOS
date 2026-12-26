import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePct, restOf, sheetBeans, tidy, toSheet } from "../src/lib/beanSheet.ts";
import type { BeanSheet } from "../src/lib/types.ts";

const blend: BeanSheet = { kind: "blend", base: "브라질", pct: 70, rows: [{ name: "케냐" }, { name: "구지", pct: 80 }, { name: "우일라", base: "콜롬비아" }, { name: "" }] };

test("블렌드: 베이스 · % 가 아래 줄에 따라가고 나머지 비율은 자동, 줄마다 고친 것은 그 줄만", () => {
  assert.deepEqual(sheetBeans(blend), ["브라질 70% + 케냐 30%", "브라질 80% + 구지 20%", "콜롬비아 70% + 우일라 30%"]);
  assert.equal(restOf(blend, blend.rows[1]), 20);
  assert.deepEqual(sheetBeans({ ...blend, pct: 60 }).slice(0, 2), ["브라질 60% + 케냐 40%", "브라질 80% + 구지 20%"]);
});
test("100% 는 베이스만, 비율 전에는 이름만", () => {
  assert.deepEqual(sheetBeans({ ...blend, rows: [{ name: "", pct: 100 }] }), ["브라질 100%"]);
  assert.deepEqual(sheetBeans({ ...blend, pct: null, rows: [{ name: "케냐" }] }), ["케냐"]);
});
test("빈 줄은 남기되 목록에는 안 들어감, 예전 기록 · 예전 기기가 고친 목록은 싱글로", () => {
  assert.equal(toSheet(sheetBeans(blend), blend), blend);
  assert.deepEqual(toSheet(["a", "b"], blend).rows, [{ name: "a" }, { name: "b" }]);
  assert.equal(toSheet([]).rows.length, 1);
});
test("줄 칸을 비우면 다시 베이스를 따라감, % 는 0~100", () => {
  assert.deepEqual(tidy({ ...blend, rows: [{ name: "x", base: "", pct: null }] }).rows, [{ name: "x" }]);
  assert.equal(parsePct("170"), 100);
  assert.equal(parsePct(""), null);
});
