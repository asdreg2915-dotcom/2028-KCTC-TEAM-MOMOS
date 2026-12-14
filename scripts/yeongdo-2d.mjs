// 영도 2D 랜드마크 지도(사용자 요청: 바다 · 해안선 먼저, 영도대교 · 부산대교 양쪽 접점과 부두, 격자 · 반복 상점 없이 여백,
// 랜드마크만 — 모모스 영도 로스터리 · 롯데백화점 광복점 · 영도경찰서 · 홈플러스 영도점, 지하철 1호선 남포역–중앙역 점선).
// 2D 화면만 쓴다(3D 는 예전 public/walk/yeongdo.json 그대로). 위치는 모두 Overture 자료(장소 · 건물 · 길 · 물)에서 찾음.
// 데이터 © OpenStreetMap contributors · Overture Maps. 카카오 · 네이버 지도 데이터는 쓰지 않는다.
// 사용: TYPES=transportation/segment,base/water,base/land_use,buildings/building python3 scripts/overture_fetch.py yeongdo2d
//       python3 scripts/overture_places.py yeongdo2d  →  node scripts/yeongdo-2d.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { inRing } from "./rpg-nature.mjs";
import { area, segDist, simplify } from "./town-geom.mjs";
import { buildCity, linkBridges } from "./rpg-city.mjs";
import { decorate } from "./yeongdo-decor.mjs";

const UPM = 6;
const [LAT, LNG, HX, HY] = [35.097, 129.0425, 900, 950];
const CACHE = join(import.meta.dirname, "..", ".cache", "overture");
const OUT = join(import.meta.dirname, "..", "public", "walk", "yeongdo-2d.json");
const kx = 111320 * Math.cos((LAT * Math.PI) / 180);
const W = HX * 2 * UPM;
const H = HY * 2 * UPM;
const P = (lon, lat) => [Math.round((lon - LNG) * kx * UPM + W / 2), Math.round((LAT - lat) * 110540 * UPM + H / 2)];
const els = JSON.parse(readFileSync(join(CACHE, "yeongdo2d.json"), "utf8")).elements;
const places = JSON.parse(readFileSync(join(CACHE, "yeongdo2d-places.json"), "utf8"));
const place = (n) => {
  const p = places.find((x) => x.n === n);
  if (!p) throw new Error(`장소 자료에 없음: ${n}`);
  return P(p.lon, p.lat);
};
const flat = (pts) => pts.flat();
const pts = (g) => g.map((q) => P(q.lon, q.lat));
const bboxOf = (p) => [Math.min(...p.filter((_, i) => !(i % 2))), Math.min(...p.filter((_, i) => i % 2)), Math.max(...p.filter((_, i) => !(i % 2))), Math.max(...p.filter((_, i) => i % 2))];

// 1) 바다 · 물: 실제 해안선을 3m 안쪽 정도로만 단순화
const areas = [];
for (const e of els) {
  const t = e.tags ?? {};
  if (!e.closed || !e.geometry) continue;
  const ring = pts(e.geometry).slice(0, -1);
  if (t.natural === "water") areas.push({ k: "water", p: flat(simplify([...ring, ring[0]], 3 * UPM).slice(0, -1)), ...(t.water === "ocean" ? { sea: 1 } : {}) });
  else if (t.hole) areas.push({ k: "land", p: flat(ring) });
  else if ((t.leisure === "park" || t.natural === "grassland") && area(flat(ring)) > 2500 * UPM * UPM) areas.push({ k: "lawn", p: flat(simplify([...ring, ring[0]], 3 * UPM).slice(0, -1)) });
}
areas.sort((a, z) => (a.k === "lawn" ? -1 : 0) - (z.k === "lawn" ? -1 : 0));

// 2) 길: 큰길(간선 · 보조 간선)과 다리만 — 골목 · 주택가 길은 빼고 여백으로
const MAJOR = { primary: 14, secondary: 12, tertiary: 9 };
const roads = [];
for (const e of els) {
  const t = e.tags ?? {};
  if (!t.highway || !e.geometry || t.tunnel === "yes") continue;
  const bridge = t.bridge === "yes";
  if (t.highway === "trunk" || t.highway.endsWith("_link")) continue; // 부산항대교 접속 고가도로 등 머리 위 길은 뺌
  const w = MAJOR[t.highway] ?? (bridge && t.highway === "footway" ? 0 : 0);
  if (!w) continue;
  const line = simplify(pts(e.geometry), 2 * UPM);
  if (!line.some(([x, y]) => x > -200 && y > -200 && x < W + 200 && y < H + 200)) continue;
  roads.push({ k: t.highway === "primary" ? "major" : "road", w: w * UPM, p: flat(line), ...(bridge ? { b: 1 } : {}) });
}

// 3) 랜드마크 건물: 실제 자리(장소 · 건물 자료)에 우리 그림 크기로(실물 크기를 그대로 쓰지 않음, 모모스가 가장 눈에 띄게)
const momos = place("momos Yeongdo Roastery & Coffee Bar");
const near = (n, maxM) => {
  const b = els.filter((e) => e.tags?.building && e.tags?.name === n && e.geometry).map((e) => pts(e.geometry));
  if (!b.length) throw new Error(`건물 자료에 없음: ${n}`);
  const c = b[0].reduce((s, q) => [s[0] + q[0] / b[0].length, s[1] + q[1] / b[0].length], [0, 0]);
  if (maxM && Math.hypot(c[0] - momos[0], c[1] - momos[1]) > maxM * UPM) throw new Error(`${n} 가 너무 멀리 있음`);
  return c.map(Math.round);
};
/** 앞(남쪽) 가운데 = (x, y), 폭 w · 깊이 d(단위) */
const rect = ([x, y], w, d) => [x - w / 2, y - d, x + w / 2, y - d, x + w / 2, y, x - w / 2, y].map(Math.round);
const L = {
  momos: { at: momos, w: 300, d: 96, k: "momos", n: "모모스 영도 로스터리" },
  lotte: { at: near("롯데백화점"), w: 250, d: 120, k: "tower", n: "롯데백화점 광복점" },
  police: { at: near("영도경찰서"), w: 150, d: 70, k: "civic", n: "영도경찰서" },
  homeplus: { at: near("Homeplus"), w: 240, d: 100, k: "shop", n: "홈플러스 영도점" },
};
const bldgs = Object.entries(L).map(([id, v]) => ({ p: rect([v.at[0], v.at[1] + v.d / 2], v.w, v.d), lv: 2, k: v.k, n: v.n, lm: 1, id }));

// 4) 지하철 1호선(남포역–중앙역, 땅속): 육지 위에 얇은 점선 + 역 표시만. 다리를 건너 영도로 잇지 않음
const nampo = place("남포역");
const jungang = place("중앙역");
const metro = flat([nampo, jungang]);
const marks = [
  { t: "남포역", x: nampo[0], y: nampo[1], r: 1, st: 1 },
  { t: "중앙역", x: jungang[0], y: jungang[1], r: 1, st: 1 },
  { t: "영도대교", ...xy(place("영도대교")), r: 1 },
  { t: "부산대교", ...xy(place("부산대교")), r: 1 },
];
function xy([x, y]) {
  return { x, y };
}

// 5) 물가: 바다와 땅이 닿는 변(해안선) — 시작 자리 · 벤치 · 걷는 길을 여기서 잡음
const sea = areas.find((a) => a.sea);
const shore = [];
for (let i = 0; i < sea.p.length; i += 2) {
  const j = (i + 2) % sea.p.length;
  const s = [sea.p[i], sea.p[i + 1], sea.p[j], sea.p[j + 1]];
  const edge = (v, m) => v <= 2 || v >= m - 2;
  if ((edge(s[0], W) || edge(s[1], H)) && (edge(s[2], W) || edge(s[3], H))) continue;
  shore.push(s);
}
const shoreNear = ([x, y]) => {
  let best = null;
  for (const s of shore) {
    const d = segDist(x, y, ...s);
    if (!best || d < best.d) {
      const [ax, ay, bx, by] = s;
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
      best = { d, x: ax + (bx - ax) * t, y: ay + (by - ay) * t };
    }
  }
  return best;
};
const mb = bboxOf(bldgs[0].p);
const start = [Math.round(mb[0] - 50), mb[3] + 50];

// 6) 걷는 길: 모모스 앞 → 모모스 옆 물가 → 해안을 따라 서쪽 → 부산대교가 영도에 내려앉는 곳(실제 해안선 꼭짓점을 땅 쪽으로 10m 들임)
const inSea = (x, y) => {
  let c = false;
  for (let i = 0, j = sea.p.length - 2; i < sea.p.length; j = i, i += 2)
    if (sea.p[i + 1] > y !== sea.p[j + 1] > y && x < ((sea.p[j] - sea.p[i]) * (y - sea.p[i + 1])) / (sea.p[j + 1] - sea.p[i + 1]) + sea.p[i]) c = !c;
  return c;
};
// 부산대교 = 남쪽 끝이 모모스에 더 가까운 다리(영도대교는 서쪽 영도경찰서 쪽에 내려앉음)
const south = (r) => (r.p[1] > r.p.at(-1) ? [r.p[0], r.p[1]] : [r.p.at(-2), r.p.at(-1)]);
const busan = roads.filter((r) => r.b && r.w === MAJOR.secondary * UPM).sort((a, z) => Math.hypot(...[0, 1].map((i) => south(a)[i] - momos[i])) - Math.hypot(...[0, 1].map((i) => south(z)[i] - momos[i])))[0];
// 다리 선을 남쪽(영도) 끝에서 따라가다 처음 물을 만나기 직전 = 내려앉는 곳
const bp = [];
for (let i = 0; i < busan.p.length; i += 2) bp.push([busan.p[i], busan.p[i + 1]]);
if (bp[0][1] < bp.at(-1)[1]) bp.reverse();
let land = bp[0];
outer: for (let i = 1; i < bp.length; i++)
  for (let k = 0; k <= 20; k++) {
    const q = [bp[i - 1][0] + ((bp[i][0] - bp[i - 1][0]) * k) / 20, bp[i - 1][1] + ((bp[i][1] - bp[i - 1][1]) * k) / 20];
    if (inSea(...q)) break outer;
    land = q;
  }
const ring = [];
for (let i = 0; i < sea.p.length; i += 2) ring.push([sea.p[i], sea.p[i + 1]]);
const nearest = (q) => ring.reduce((b, v, i) => (Math.hypot(v[0] - q[0], v[1] - q[1]) < Math.hypot(ring[b][0] - q[0], ring[b][1] - q[1]) ? i : b), 0);
const ia = nearest([(mb[0] + mb[2]) / 2, mb[1]]);
const ib = nearest(land);
const arc = (a, b, dir) => {
  const o = [];
  for (let i = a; ; i = (i + dir + ring.length) % ring.length) {
    o.push(ring[i]);
    if (i === b || o.length > ring.length) return o;
  }
};
const len = (a) => a.reduce((s, v, i) => (i ? s + Math.hypot(v[0] - a[i - 1][0], v[1] - a[i - 1][1]) : 0), 0);
const along = [arc(ia, ib, 1), arc(ia, ib, -1)].sort((a, z) => len(a) - len(z))[0];
const inward = along.map(([x, y], i) => {
  const [a, b] = [along[Math.max(0, i - 1)], along[Math.min(along.length - 1, i + 1)]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let [nx, ny] = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  if (inSea(x + nx * 30, y + ny * 30)) [nx, ny] = [-nx, -ny];
  return [Math.round(x + nx * 10 * UPM), Math.round(y + ny * 10 * UPM)];
});
const route = [start, [start[0], mb[1] - 20], ...inward.slice(1), land.map(Math.round)].filter((v, i, a) => !i || Math.hypot(v[0] - a[i - 1][0], v[1] - a[i - 1][1]) > 30);
// 해안 꼭짓점이 성기면 마지막 점이 착지를 지나쳐 되돌아옴 → 그 앞에서 착지로 바로 가도 물에 안 빠지면 건너뜀
const clear = (a, b) => Array.from({ length: 41 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / 40, a[1] + ((b[1] - a[1]) * k) / 40]).every((q) => !inSea(...q));
if (route.length > 4 && clear(route.at(-3), route.at(-1))) route.splice(-2, 1);
const mid = inward[Math.floor(inward.length / 2)];
// 7) 동네(사용자 요청: 실제 지도와 맞추지 말고 도시 + 마을, 자연 랜드마크만 지킴): 실제 길은 다리만 남기고 바둑판 동네를 새로 지음
const isles = areas.filter((a) => a.k === "land");
const water = (x, y) => (inSea(x, y) && !isles.some((a) => inRing(a.p, x, y)) ? 2 : 0);
const lmBox = (b) => {
  const [x0, y0, x1, y1] = bboxOf(b.p);
  return [x0 - 60, y0 - 90, x1 + 60, y1 + 70];
};
const at = (k) => L[k].at;
const bridges = roads.filter((r) => r.b);
const city = buildCity({
  bridges,
  W,
  H,
  water,
  keep: [...bldgs.map(lmBox), [start[0] - 90, start[1] - 90, start[0] + 90, start[1] + 90]],
  cores: [[...at("momos"), 1, 190 * UPM], [...at("lotte"), 0.85, 160 * UPM], [...at("homeplus"), 0.6, 120 * UPM], [...at("police"), 0.6, 120 * UPM], [W * 0.75, H * 0.8, 0.4, 100 * UPM], [W * 0.3, H * 0.85, 0.4, 100 * UPM]],
  avoid: route.slice(1).map((q, i) => [...route[i], ...q]),
  anchor: [(mb[0] + mb[2]) / 2, mb[3]],
  upm: UPM,
});
roads.length = 0;
roads.push(...city.roads, ...linkBridges(bridges, city.xs, city.ys, water), ...bridges);
bldgs.push(...city.bldgs);
areas.push(...city.areas);
areas.sort((a, z) => (a.k === "lawn" || a.k === "pave" ? -1 : 0) - (z.k === "lawn" || z.k === "pave" ? -1 : 0));
const decor = decorate({ W, H, inSea, roads, bldgs, route, start, bench: mid, city: (x, y) => Math.min(1, city.dens(x, y) * 1.6) });
const out = {
  id: "yeongdo",
  style: "flat",
  region: "영도",
  w: W,
  h: H,
  upm: UPM,
  start,
  areas,
  roads,
  bldgs,
  trees: decor.trees,
  props: [...city.props, ...decor.props],
  deco: decor.deco,
  labels: [],
  marks,
  metro,
  stroll: { route, bench: { x: mid[0], y: mid[1], look: [Math.round(land[0]), Math.round(land[1]) - 400] }, names: [], peek0: [Math.round((mb[0] + mb[2]) / 2), mb[1] - 200] },
  src: "© OpenStreetMap contributors · Overture Maps",
};
writeFileSync(OUT, JSON.stringify(out));
const sm = shoreNear([(mb[0] + mb[2]) / 2, mb[1]]);
console.log(`yeongdo-2d ${W}×${H} 면 ${areas.length} 길 ${roads.length}(다리 ${roads.filter((r) => r.b).length}) 해안 변 ${shore.length}`);
console.log("건물", bldgs.length, "길", roads.length, "나무", decor.trees.length / 2, "장식", decor.deco.length / 3, "가로등", decor.props.length);
console.log("부산대교 영도 착지", land.map(Math.round), "걷는 길 점", route.length, Math.round(len(route) / UPM), "m", "벤치", mid);
console.log("랜드마크", JSON.stringify(Object.fromEntries(Object.entries(L).map(([k, v]) => [k, v.at]))), "남포", nampo, "중앙", jungang, "시작", start, "모모스→물가", Math.round(sm.d / UPM), "m", [Math.round(sm.x), Math.round(sm.y)]);
