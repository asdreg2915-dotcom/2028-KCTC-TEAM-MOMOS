// 2D 산책 지도(귀여운 MMORPG 풍) 만들기 — 영도 말고 모든 장소(사용자 요청: 다른 지역도 다 바꿔 줘, 실제 지도와 맞추지 말고 자연스러운 도시,
// 대신 천 · 대교 · 부두 같은 자연 랜드마크는 지킴). 자연은 rpg-nature(실제 자료), 동네는 rpg-city(만들어 넣음), 꾸미기는 yeongdo-decor.
// 사용: node scripts/rpg-town.mjs [id…]  (없으면 영도 빼고 전부)  →  public/walk/<id>-2d.json   영도는 scripts/yeongdo-2d.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AREAS } from "./osm-places.mjs";
import { buildCity, linkBridges } from "./rpg-city.mjs";
import { inRing, nature, waterMarks } from "./rpg-nature.mjs";
import { decorate } from "./yeongdo-decor.mjs";

const UPM = 6;
const CACHE = join(import.meta.dirname, "..", ".cache", "overture");
const OUT = join(import.meta.dirname, "..", "public", "walk");
/** 장소마다: 구역 띠 위 이름 · 모모스 매장 이름(없으면 가운데 랜드마크) */
const SPEC = {
  oncheonjang: { region: "온천장", momos: "모모스커피 온천장점" },
  marine: { region: "마린시티", momos: "모모스커피 마린시티점" },
  domoheon: { region: "남천동", center: { id: "domoheon", n: "도모헌", k: "civic", w: 260, d: 110 } },
  bukhang: { region: "북항", park: "북항 친수공원" },
  oncheoncheon: { region: "온천천", park: "온천천 시민공원" },
};
const rect = ([x, y], w, d) => [x - w / 2, y - d, x + w / 2, y - d, x + w / 2, y, x - w / 2, y].map(Math.round);

function build(id) {
  const spec = SPEC[id];
  const { lat, lng, hx, hy } = AREAS.find((a) => a.id === id);
  const kx = 111320 * Math.cos((lat * Math.PI) / 180);
  const W = Math.round(hx * 2 * UPM);
  const H = Math.round(hy * 2 * UPM);
  const P = (lon, la) => [Math.round((lon - lng) * kx * UPM + W / 2), Math.round((lat - la) * 110540 * UPM + H / 2)];
  const els = JSON.parse(readFileSync(join(CACHE, `${id}.json`), "utf8")).elements;
  const places = JSON.parse(readFileSync(join(CACHE, `${id}-places.json`), "utf8"));
  const nat = nature(els, P, UPM);
  const { water } = nat;
  const dryNear = ([x, y]) => {
    // 가운데가 물이면 가장 가까운 마른 땅으로(나선으로 찾음)
    for (let r = 0; r < 3000; r += 30)
      for (let a = 0; a < 6.28; a += 0.3) {
        const q = [Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r)];
        if (q[0] > 300 && q[1] > 300 && q[0] < W - 300 && q[1] < H - 300 && !water(...q) && !water(q[0], q[1] - 200) && !water(q[0] - 200, q[1]) && !water(q[0] + 200, q[1])) return q;
      }
    return [x, y];
  };
  const mp = places.find((p) => /모모스|momos/i.test(p.n));
  const center = dryNear(mp ? P(mp.lon, mp.lat) : [W / 2, H / 2]);
  const bldgs = [];
  const keep = [];
  const areas = [...nat.areas];
  const marks = waterMarks(nat.named, ...center);
  let anchor = [center[0], center[1]];
  if (spec.momos || spec.center) {
    const c = spec.center ?? { id: "momos", n: spec.momos, k: "momos", w: 300, d: 96 };
    const b = { p: rect(center, c.w, c.d), lv: 2, k: c.k, n: c.n, lm: 1, id: c.id };
    bldgs.push(b);
    keep.push([center[0] - c.w / 2 - 40, center[1] - c.d - c.w / 3 - 40, center[0] + c.w / 2 + 40, center[1] + 50]);
    if (spec.center) {
      // 도모헌: 정원(잔디) 안의 집
      const g = [center[0] - c.w / 2 - 120, center[1] - c.d - 140, center[0] + c.w / 2 + 120, center[1] + 120];
      areas.push({ k: "lawn", p: [g[0], g[1], g[2], g[1], g[2], g[3], g[0], g[3]] });
      keep.push(g);
    }
    anchor = [center[0], center[1]];
  } else if (spec.park) {
    const g = [center[0] - 420, center[1] - 300, center[0] + 420, center[1] + 260];
    areas.push({ k: "lawn", p: [g[0], g[1], g[2], g[1], g[2], g[3], g[0], g[3]] });
    keep.push(g);
    marks.push({ t: spec.park, x: center[0], y: center[1], r: 1 });
  }
  const parks = areas.filter((a) => a.k === "lawn" && !keep.some((k) => a.p[0] === k[0] && a.p[1] === k[1]));
  for (const b of nat.bridges) if (b.n && !marks.some((m) => m.t === b.n)) marks.push({ t: b.n, x: b.p[Math.floor(b.p.length / 4) * 2], y: b.p[Math.floor(b.p.length / 4) * 2 + 1], r: 1 });
  // 동네 중심: 모모스(또는 가운데) + 둘레 작은 마을 둘(자리로 정함, 마른 땅)
  const cores = [[...center, 1, 190 * UPM]];
  for (const [fx, fy] of [[0.18, 0.22], [0.8, 0.78]]) {
    const q = dryNear([W * fx, H * fy]);
    cores.push([...q, 0.45, 90 * UPM]);
  }
  const city = buildCity({
    W,
    H,
    water,
    keep,
    bridges: nat.bridges,
    park: (x, y) => parks.some((a) => inRing(a.p, x, y)),
    cores,
    anchor,
    upm: UPM,
  });
  const links = linkBridges(nat.bridges, city.xs, city.ys, water);
  const roads = [...nat.rivers, ...city.roads, ...links, ...nat.bridges.map(({ n, ...r }) => r)];
  bldgs.push(...city.bldgs);
  areas.push(...city.areas);
  const mb = box(bldgs[0]?.p ?? [center[0] - 1, center[1] - 1, center[0] + 1, center[1]]);
  const start = spec.park ? nearestRoad(city.roads, [center[0], center[1] + 320], water) : [Math.round(mb[0] - 50), mb[3] + 50];
  const decor = decorate({ W, H, inSea: (x, y) => water(x, y) > 0, roads: roads.filter((r) => r.k !== "river"), bldgs, route: [], start, bench: null, city: (x, y) => Math.min(1, city.dens(x, y) * 1.6) });
  const out = {
    id,
    style: "flat",
    region: spec.region,
    w: W,
    h: H,
    upm: UPM,
    start,
    areas: areas.sort((a, z) => order(a) - order(z)),
    roads,
    bldgs,
    trees: decor.trees,
    props: [...city.props, ...decor.props],
    deco: decor.deco,
    labels: [],
    marks,
    src: "© OpenStreetMap contributors · Overture Maps",
  };
  writeFileSync(join(OUT, `${id}-2d.json`), JSON.stringify(out));
  const count = (k) => bldgs.filter((b) => b.k === k).length;
  console.log(`${id}-2d ${W}×${H} 건물 ${bldgs.length}(상가 ${count("shop")} 주택 ${count("house")} 빌라 ${count("villa")} 아파트 ${count("apt")} 고층 ${count("tower")}) 길 ${city.roads.length}(다리 ${city.roads.filter((r) => r.b).length}) 실제 다리 ${nat.bridges.length} 천 ${nat.rivers.length} 물 ${nat.areas.filter((a) => a.k === "water").length} 나무 ${decor.trees.length / 2} 이름 ${marks.map((m) => m.t).join(",")} 시작 ${start}`);
}

const ORDER = { lawn: 0, pave: 1, water: 2, land: 3 };
const order = (a) => ORDER[a.k] ?? 9;
function box(p) {
  const xs = p.filter((_, i) => !(i % 2));
  const ys = p.filter((_, i) => i % 2);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
function nearestRoad(roads, [cx, cy], water) {
  let best = null;
  for (const r of roads) {
    if (r.b) continue;
    for (let t = 0; t <= 1; t += 0.1) {
      const q = [Math.round(r.p[0] + (r.p[2] - r.p[0]) * t), Math.round(r.p[1] + (r.p[3] - r.p[1]) * t)];
      const d = Math.hypot(q[0] - cx, q[1] - cy);
      if (!water(...q) && (!best || d < best.d)) best = { d, q };
    }
  }
  return best?.q ?? [cx, cy];
}

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SPEC);
for (const id of ids) build(id);
