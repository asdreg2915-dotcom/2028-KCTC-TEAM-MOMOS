// 영도 2D 동네(사용자와 정한 구성, 2026-12-26): 로스터리 둘레 몇 골목만 촘촘하게.
// 비스듬한 해안 → 나무 데크 + 벤치 → 잔디 + 흙길 → 모모스 앞마당 → 큰길 → 돌 골목 마을. 실제 지도가 아니라 만들어 넣은 동네.
// 실행: node scripts/yeongdo-2d.mjs → public/walk/yeongdo-2d.json
import { writeFileSync } from "node:fs";

const [W, H] = [3000, 3500];
let seed = 7;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = (a) => a[Math.floor(R() * a.length)];
const flat = (a) => a.flat();

/** 꺾은선 위 x 자리의 y */
const yAt = (line, x) => {
  for (let i = 1; i < line.length; i++) {
    const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
    if (x <= bx) return ay + ((by - ay) * (x - ax)) / (bx - ax);
  }
  return line.at(-1)[1];
};
const down = (line, d) => line.map(([x, y]) => [x, y + d]);

const coast = [[0, 1170], [500, 1050], [1000, 950], [1450, 800], [2050, 640], [2550, 470], [W, 380]];
const main = [[-60, 2260], [520, 2225], [1020, 2050], [1520, 1985], [2120, 1970], [2620, 1850], [W + 60, 1700]];
const lane = [[-60, 2890], [320, 2820], [1000, 2870], [1600, 2740], [2010, 2810], [2520, 2870], [W + 60, 2740]];
const alleyA = [[830, 2110], [860, 2430], [1000, 2870], [930, 3180], [905, H + 60]];
const alleyB = [[2110, 1970], [2110, 2330], [1960, 2560], [2010, 2810], [2180, 3140], [2130, H + 60]];
const plaza = [[960, 1890], [905, 1640], [1080, 1420], [1500, 1350], [2060, 1370], [2230, 1590], [2170, 1915], [1540, 1945]];
const dirt = [
  [[1240, 1450], [1270, 1230], [1190, 990]],
  [[2010, 1440], [2170, 1190], [2210, 680]],
  [[980, 1760], [620, 1700], [380, 1420], [350, 1170]],
];
const ROAD = 118;
const EDGE = ROAD / 2 + 18 + 12; // 찻길 절반 + 보도 + 숨통

/** 그림 높이(CityBldg wallOf · roofOf 와 같은 식) */
const U = 1.5;
const wallH = (k, lv) => U * (k === "house" ? 50 + (lv - 1) * 22 : k === "shop" ? 52 + (lv - 1) * 26 : k === "villa" ? 34 + lv * 26 : 64);
const D = 110;
const roofH = (k) => D * (k === "house" || k === "civic" ? 0.7 : 0.5);
const artH = (k, lv) => wallH(k, lv) + roofH(k);

const bldgs = [{ p: [1290, 1640, 1770, 1640, 1770, 1760, 1290, 1760], lv: 1, k: "momos", n: "모모스 영도 로스터리", lm: 1, id: "momos" }];
let lastV = 0;
const add = (x, base, w, k, lv) => {
  lastV = (lastV + 1 + Math.floor(R() * 3)) % 4;
  const [x0, x1, y1] = [Math.round(x), Math.round(x + w), Math.round(base)];
  bldgs.push({ p: [x0, y1 - D, x1, y1 - D, x1, y1, x0, y1], lv, k, v: lastV, u: U });
};
/** 줄 하나: 위쪽 선(top)에서 그림 꼭대기가 떨어지게 세움 */
const rowBelow = (line, off, list) => list.forEach(([x, w, k, lv]) => add(x, Math.max(yAt(line, x), yAt(line, x + w)) + off + artH(k, lv), w, k, lv));
/** 줄 하나: 건물 발이 아래쪽 선 바로 위에 닿게 세움 */
const rowAbove = (line, off, list) => list.forEach(([x, w, k, lv]) => add(x, Math.min(yAt(line, x), yAt(line, x + w)) - off, w, k, lv));

// 큰길 북쪽(로스터리 양옆)
rowAbove(main, EDGE, [[90, 230, "shop", 1], [360, 200, "house", 1], [600, 190, "house", 1], [2330, 230, "shop", 1], [2620, 210, "villa", 2]]);
// 큰길 남쪽: 가게가 붙어 선 거리
rowBelow(main, EDGE, [[60, 220, "shop", 1], [290, 200, "shop", 2], [530, 210, "house", 1], [960, 220, "shop", 1], [1190, 200, "shop", 2], [1400, 220, "shop", 1], [1660, 220, "villa", 2], [2230, 230, "shop", 1], [2480, 210, "villa", 3], [2720, 210, "house", 1]]);
// 골목 마을
rowAbove(lane, 40, [[60, 200, "house", 1], [330, 210, "house", 1], [600, 200, "house", 2], [1130, 210, "house", 1], [1420, 210, "villa", 2], [1690, 190, "house", 1], [2180, 210, "house", 1], [2470, 200, "house", 1], [2730, 200, "house", 2]]);
rowBelow(lane, 44, [[70, 210, "house", 1], [360, 200, "house", 1], [640, 200, "villa", 2], [1110, 210, "house", 1], [1400, 200, "house", 1], [1680, 210, "house", 2], [2290, 210, "house", 1], [2590, 210, "house", 1]]);
rowBelow(down(lane, 260), 44, [[160, 210, "house", 1], [560, 210, "house", 1], [1090, 200, "house", 1], [1520, 220, "civic", 1], [2350, 210, "house", 1], [2680, 200, "house", 1]]);

const seg = (px, py, [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};
const near = (line, x, y, d) => line.some((p, i) => i && seg(x, y, line[i - 1], p) < d);
const inP = (poly, x, y) => poly.reduce((c, [xi, yi], i) => {
  const [xj, yj] = poly[(i || poly.length) - 1];
  return yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi ? !c : c;
}, false);
const boxes = bldgs.map((b) => ({ x0: b.p[0], x1: b.p[2], y1: b.p[5], top: b.p[5] - (b.id ? 290 : artH(b.k, b.lv)) }));
/** 물건 발 자리로 괜찮은가: 길 · 마당 · 데크 · 바다 · 건물 그림을 피함(h = 물건 키: 뒤 건물의 문 · 간판을 가리지 않게) */
const open = (x, y, r, h) =>
  y > yAt(coast, x) + 190 &&
  !near(main, x, y, EDGE + r) && ![lane, alleyA, alleyB, ...dirt].some((l) => near(l, x, y, 40 + r)) &&
  !inP(plaza, x, y) && !inP(plaza, x, y + 30) && !inP(plaza, x + r, y) && !inP(plaza, x - r, y) &&
  !boxes.some((b) => x > b.x0 - r - 8 && x < b.x1 + r + 8 && y > b.top - 6 && y - h * 0.6 < b.y1);

const trees = [];
const treeOk = (x, y, d) => { for (let i = 0; i < trees.length; i += 2) if (Math.hypot(trees[i] - x, trees[i + 1] - y) < d) return false; return true; };
for (let i = 0; i < 5000 && trees.length < 132; i++) {
  const [x, y] = [Math.round(50 + R() * (W - 100)), Math.round(700 + R() * (H - 740))];
  if (open(x, y, 44, 110) && treeOk(x, y, 135)) trees.push(x, y);
}
const deco = [];
for (let i = 0; i < 4000 && deco.length < 330; i++) {
  const [x, y] = [Math.round(30 + R() * (W - 60)), Math.round(700 + R() * (H - 740))];
  if (open(x, y, 14, 10) && treeOk(x, y, 50)) deco.push(x, y, pick([0, 0, 1, 3, 3, 3, 2]));
}

// 데크: 벤치 넷 + 가로등 + 계류 기둥
const deckMid = down(coast, 108);
const props = [];
const put = (k, x, y) => props.push({ k, x: Math.round(x), y: Math.round(y) });
for (const x of [560, 1560, 1960, 2420]) put("bench", x, yAt(deckMid, x) + 12);
for (const x of [150, 760, 1360, 1760, 2210, 2700]) put("lamp", x, yAt(deckMid, x) - 26);
for (const x of [60, 400, 900, 1250, 1700, 2120, 2600, 2900]) put("bollard", x, yAt(coast, x) + 34);
for (const [k, x, y] of [["table", 1070, 1700], ["table", 1130, 1580], ["table", 1960, 1720], ["table", 2070, 1600], ["crate", 1830, 1760], ["crate", 1872, 1782], ["pot", 1262, 1772], ["pot", 1780, 1720], ["lamp", 1010, 1870], ["lamp", 2120, 1880]]) put(k, x, y);
for (const [x, y] of [[420, 640], [1130, 420], [1800, 230], [2560, 170]]) put("boat", x, y);
const bx = 1060;

const town = {
  id: "yeongdo", style: "flat", region: "영도", w: W, h: H, upm: 6,
  start: [1600, 1870],
  areas: [
    { k: "water", p: flat([[0, 0], [W, 0], ...[...coast].reverse()]) },
    { k: "deck", p: flat([...down(coast, 40), ...[...down(coast, 176)].reverse()]) },
    { k: "pave", p: flat(plaza) },
  ],
  roads: [
    { k: "major", w: ROAD, p: flat(main) },
    ...[lane, alleyA, alleyB].map((l) => ({ k: "foot", w: 58, p: flat(l), s: 1 })),
    ...dirt.map((l) => ({ k: "foot", w: 58, p: flat(l) })),
  ],
  bldgs, trees, props, deco, labels: [], marks: [],
  zebra: [[1290, 2015]],
  stroll: {
    route: [[1600, 1870], [1190, 1850], [1170, 1500], [1265, 1240], [1190, 1060], [bx, Math.round(yAt(deckMid, bx)) + 30]],
    bench: { x: bx, y: Math.round(yAt(deckMid, bx)) + 12, look: [bx + 20, 620] },
    names: [],
  },
  src: "로스터리 둘레를 상상해 그린 동네예요",
};
writeFileSync(new URL("../public/walk/yeongdo-2d.json", import.meta.url), JSON.stringify(town));
console.log(`건물 ${bldgs.length} · 나무 ${trees.length / 2} · 장식 ${deco.length / 3} · 소품 ${props.length}`);
for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) if (a.x0 < b.x1 && b.x0 < a.x1 && a.top < b.y1 && b.top < a.y1) console.log("겹침", a, b);
