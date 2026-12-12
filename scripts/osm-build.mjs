// 산책 지도 실물 데이터: scripts/overture_fetch.py 가 받아 둔 장소 둘레의 건물 · 길 · 물 · 공원
// (.cache/overture/<장소>.json, OSM 모양 요소)을 우리 그림 좌표(위가 북쪽, 1m = UPM 단위)로 바꿔
// public/walk/<장소>.json 에 쓴다. 데이터 © OpenStreetMap contributors · Overture Maps — 화면에 출처를 늘 표시한다.
// 카카오 지도 · 로드뷰 데이터는 약관상 저장 · 2차 제작이 안 되므로 쓰지 않는다.
// 사용: python3 scripts/overture_fetch.py [id…] → node scripts/osm-build.mjs [id…]   (없으면 전부)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { decorate } from "./osm-decor.mjs";
import { coastWater, joinRings } from "./osm-geom.mjs";
import { AREAS } from "./osm-places.mjs";

const UPM = 6;
const OUT = join(import.meta.dirname, "..", "public", "walk");
const CACHE = join(import.meta.dirname, "..", ".cache", "overture");
const VCACHE = join(import.meta.dirname, "..", ".cache", "vworld");

/** 길 종류별 폭(m) */
const ROAD_M = {
  motorway: 16, trunk: 16, primary: 14, secondary: 11, tertiary: 9, unclassified: 6, residential: 6,
  living_street: 5, service: 4, pedestrian: 5, footway: 2.5, path: 2.5, steps: 2.5, cycleway: 2.5, track: 3,
  motorway_link: 8, trunk_link: 8, primary_link: 8, secondary_link: 7, tertiary_link: 6, sidewalk: 2.5, crosswalk: 3, bridleway: 2.5,
};
const FOOT = new Set(["pedestrian", "footway", "path", "steps", "cycleway", "track", "sidewalk", "crosswalk", "bridleway"]);

function areaKind(t) {
  if (t.natural === "water" || t.landuse === "basin" || t.landuse === "reservoir") return "water";
  if (t.natural === "wood" || t.landuse === "forest") return "forest";
  if (t.natural === "beach" || t.natural === "sand") return "sand";
  if (t.amenity === "parking" || t["area:highway"] || t.man_made === "pier" || t.man_made === "breakwater") return "pave";
  if (t.leisure || t.landuse || t.natural === "scrub" || t.natural === "grassland") return "lawn";
  return null;
}

const ORDER = { lawn: 0, forest: 1, sand: 2, water: 3, pave: 4 };

async function build(place) {
  const { id, lat, lng, hx, hy } = place;
  const kx = 111320 * Math.cos((lat * Math.PI) / 180);
  const ky = 110540;
  const W = Math.round(hx * 2 * UPM);
  const H = Math.round(hy * 2 * UPM);
  const P = (g) => [Math.round((g.lon - lng) * kx * UPM + W / 2), Math.round((lat - g.lat) * ky * UPM + H / 2)];
  const flat = (geom) => geom.flatMap((g) => P(g));
  const data = JSON.parse(readFileSync(join(CACHE, `${id}.json`), "utf8"));

  const areas = [];
  const roads = [];
  const bldgs = [];
  const nodes = [];
  const coast = [];
  const labels = [];
  for (const el of data.elements) {
    const t = el.tags ?? {};
    if (el.type === "node") {
      nodes.push({ t, p: P(el) });
      continue;
    }
    if (el.type === "relation") {
      const outer = joinRings((el.members ?? []).filter((m) => m.type === "way" && m.role !== "inner" && m.geometry).map((m) => m.geometry.map(P)));
      for (const ring of outer) {
        if (t.building) bldgs.push({ p: ring.flat(), lv: levels(t), k: bkind(t), ...(t.name ? { n: t.name } : {}) });
        else if (areaKind(t)) areas.push({ k: areaKind(t), p: ring.flat() });
      }
      continue;
    }
    if (!el.geometry) continue;
    const pts = flat(el.geometry);
    const closed = !!el.closed && el.geometry.length > 3;
    if (t.natural === "coastline") coast.push(el.geometry.map(P));
    else if (t.hole && closed) areas.push({ k: "land", p: pts.slice(0, -2) });
    else if (t.building && closed) bldgs.push({ p: pts.slice(0, -2), lv: levels(t), k: bkind(t), ...(t.name ? { n: t.name } : {}) });
    else if (t.highway && !t["area:highway"] && ROAD_M[t.highway] && t.tunnel !== "yes" && t.area !== "yes") {
      const k = FOOT.has(t.highway) ? "foot" : t.highway.startsWith("motorway") || t.highway.startsWith("trunk") || t.highway.startsWith("primary") ? "major" : "road";
      roads.push({ k, w: Math.round(ROAD_M[t.highway] * UPM), p: pts, ...(t.bridge ? { b: 1 } : {}), ...(t.layer > 0 ? { l: +t.layer } : {}) });
      if (t.name && k !== "foot" && el.geometry.length > 1) labels.push({ name: t.name, pts: el.geometry.map(P) });
    } else if (t.railway && t.tunnel !== "yes") roads.push({ k: "rail", w: Math.round(4 * UPM), p: pts, ...(t.bridge ? { b: 1 } : {}) });
    else if (t.waterway && !closed) roads.push({ k: "river", w: Math.round((+t.width || (t.waterway === "river" ? 12 : 4)) * UPM), p: pts });
    else if (closed && areaKind(t)) {
      areas.push({ k: areaKind(t), p: pts.slice(0, -2) });
      if (t.name && (t.leisure === "park" || t.natural === "water")) labels.push({ name: t.name, pts: el.geometry.map(P), area: true });
    } else if (t.man_made === "pier" || t.man_made === "breakwater") roads.push({ k: "foot", w: Math.round(5 * UPM), p: pts, b: 1 });
  }
  const official = vworldBldgs(id, P);
  if (official.length) {
    // 브이월드 건물(실제 발자국 · 지상 층수)을 쓰고, 그 안에 가운데가 들어가지 않는 Overture 건물만 남긴다(가게 이름 건물은 늘 남김)
    const kept = bldgs.filter((b) => b.k === "momos" || !official.some((o) => inside(o.p, mid(b.p))));
    bldgs.length = 0;
    bldgs.push(...official, ...kept);
  }
  markStore(id, bldgs, W / 2, H / 2);
  const sea = coastWater(coast, W, H);
  areas.push(...sea.water.map((p) => ({ k: "water", p, sea: 1 })), ...sea.land.map((p) => ({ k: "land", p })));
  areas.sort((a, z) => (ORDER[a.k] ?? 9) - (ORDER[z.k] ?? 9));

  const world = { id, w: W, h: H, upm: UPM, start: [W / 2, H / 2].map(Math.round), areas, roads, bldgs };
  const decor = decorate(world, nodes, labels);
  const out = { ...world, ...decor, src: `© OpenStreetMap contributors · Overture Maps${official.length ? " · 국토교통부 브이월드" : ""}` };
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, `${id}.json`), JSON.stringify(out));
  console.log(`  건물 ${bldgs.length} · 길 ${roads.length} · 면 ${areas.length} · 나무 ${decor.trees.length / 2} · 소품 ${decor.props.length} · 글자 ${decor.labels.length}`);
}

/** .cache/vworld/<장소>.json (scripts/vworld_fetch.mjs) → 우리 건물. 없으면 빈 목록 */
function vworldBldgs(id, P) {
  const file = join(VCACHE, `${id}.json`);
  if (!existsSync(file)) return [];
  const out = [];
  for (const it of JSON.parse(readFileSync(file, "utf8")).items) {
    const f = it.f > 0 ? it.f : it.h > 0 ? Math.max(1, Math.round(it.h / 3.2)) : 0;
    const t = { building: "yes", ...(f ? { "building:levels": f } : {}), ...(it.n ? { name: it.n } : {}) };
    for (const ring of it.g) {
      if (ring.length < 4) continue;
      const p = ring.slice(0, -1).flatMap(([lon, lat]) => P({ lon, lat }));
      const lv = levels(t);
      out.push({ p, lv, k: useKind(it.u, lv, polyArea(p) / (UPM * UPM), it.n ?? ""), ...(it.n ? { n: it.n } : {}) });
    }
  }
  return out;
}

/** 가게 장소(가운데 = 가게 좌표)는 그 자리를 덮는 건물을 모모스로(낮은 건물만 모양까지, 높은 건물은 이름만). 겹친 작은 건물은 뺌 */
const STORES = new Set(["yeongdo", "oncheonjang", "marine"]);
function markStore(id, bldgs, x, y) {
  if (!STORES.has(id) || bldgs.some((b) => b.k === "momos")) return;
  const hit = bldgs.filter((b) => inside(b.p, [x, y])).sort((a, z) => polyArea(z.p) - polyArea(a.p))[0];
  if (!hit) return;
  hit.n = "모모스커피";
  if (hit.lv <= 3) hit.k = "momos";
  for (let i = bldgs.length - 1; i >= 0; i--) if (bldgs[i] !== hit && inside(hit.p, mid(bldgs[i].p))) bldgs.splice(i, 1);
}

const mid = (p) => {
  let x = 0, y = 0;
  for (let i = 0; i < p.length; i += 2) (x += p[i]), (y += p[i + 1]);
  return [(x * 2) / p.length, (y * 2) / p.length];
};
function inside(p, [x, y]) {
  let c = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [p[i], p[i + 1], p[j], p[j + 1]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function levels(t) {
  const lv = parseFloat(t["building:levels"]);
  if (lv > 0) return Math.min(lv, 80);
  const h = parseFloat(t.height);
  if (h > 0) return Math.max(1, Math.round(h / 3));
  return { apartments: 15, house: 2, detached: 2, warehouse: 1, industrial: 2, church: 2, commercial: 5, retail: 3, office: 8, hotel: 12, school: 4, shed: 1, roof: 1 }[t.building] ?? 3;
}

function bkind(t) {
  const b = t.building;
  const n = t.name ?? "";
  if (/모모스|momos/i.test(n)) return "momos";
  if (/교회|성당|church/i.test(n) || ["church", "chapel", "cathedral"].includes(b)) return "church";
  if (/[사암]$|사찰|temple/i.test(n) || ["temple", "shrine"].includes(b)) return "temple";
  if (["industrial", "factory", "manufacture"].includes(b)) return "factory";
  if (["warehouse", "hangar", "shed", "storage_tank", "garage", "garages"].includes(b)) return "shed";
  if (["house", "detached", "semidetached_house"].includes(b)) return "house";
  if (b === "apartments" || /아파트/.test(n)) return levels(t) >= 6 ? "apt" : "villa";
  if (b === "residential") return levels(t) >= 6 ? "apt" : levels(t) >= 3 ? "villa" : "house";
  if (["school", "university", "college", "kindergarten", "hospital", "public", "civic", "government", "train_station", "transportation"].includes(b)) return "civic";
  if (["office", "hotel"].includes(b)) return levels(t) >= 6 ? "tower" : "shop";
  if (["commercial", "retail", "supermarket"].includes(b)) return levels(t) >= 8 ? "tower" : "shop";
  if (b === "roof") return "roof";
  return levels(t) >= 12 ? "tower" : "box";
}

/** 브이월드 건축물 용도 코드(대분류) + 층수 · 넓이(m²) · 이름 → 그림 종류 */
function useKind(u, lv, m2, n) {
  if (/모모스|momos/i.test(n)) return "momos";
  if (/교회|성당/.test(n)) return "church";
  if (/아파트|맨션|타운/.test(n) && lv >= 6) return "apt";
  switch (u) {
    case "01000": return lv >= 3 ? "villa" : "house"; // 단독주택(다가구 포함)
    case "02000": return lv >= 6 ? "apt" : "villa"; // 공동주택
    case "03000": case "04000": case "07000": return lv >= 8 ? "tower" : "shop"; // 근린생활 · 판매
    case "14000": case "15000": case "16000": return lv >= 6 ? "tower" : "shop"; // 업무 · 숙박 · 위락
    case "06000": return /[사암]$|절/.test(n) ? "temple" : "church"; // 종교
    case "17000": return "factory";
    case "18000": case "19000": case "20000": case "21000": case "22000": case "26000": return "shed"; // 창고 · 위험물 · 자동차 · 동식물 · 발전
    case "05000": case "08000": case "09000": case "10000": case "11000": case "12000": case "13000": case "24000": case "25000": return "civic"; // 문화 · 운수 · 의료 · 교육 · 노유자 · 수련 · 운동 · 국방 · 방송
  }
  if (lv >= 12) return "tower";
  if (lv <= 2 && m2 > 600) return "shed";
  if (lv <= 2 && m2 < 140) return "house";
  return lv >= 3 && m2 < 400 ? "villa" : "box";
}

function polyArea(p) {
  let a = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1];
  return Math.abs(a / 2);
}

const only = process.argv.slice(2);
for (const place of AREAS.filter((p) => !only.length || only.includes(p.id))) await build(place);
