// 2D 산책 지도의 자연 랜드마크만 실제 자료에서(사용자 요청: 천 · 대교 · 부두 같은 것만 지키고 동네는 새로 지음):
// 바다 · 강 · 천(면과 물줄기), 물 위를 지나는 실제 다리, 부두, 큰 공원 · 숲. 데이터 © OpenStreetMap contributors · Overture Maps.
import { area, segDist, simplify } from "./town-geom.mjs";

const RIVER_M = { river: 12, canal: 10, stream: 5, ditch: 3, drain: 3 };
const ROAD_M = { primary: 14, secondary: 11, tertiary: 9, residential: 7, unclassified: 7, service: 5 };

export function inRing(p, x, y) {
  let c = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
    if (p[i + 1] > y !== p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) c = !c;
  return c;
}

/** els = OSM 모양 요소, P = 경위도 → 그림 좌표. 돌려줌: areas(물 · 섬 · 공원) · rivers(물줄기 선) · bridges · water(x, y) → 0 땅 · 1 천 · 2 바다 */
export function nature(els, P, UPM) {
  const pts = (g) => g.map((q) => P(q.lon, q.lat));
  const areas = [];
  const rivers = [];
  const named = [];
  for (const e of els) {
    const t = e.tags ?? {};
    if (!e.geometry) continue;
    const ring = pts(e.geometry);
    const closed = e.closed && ring.length > 3;
    if (t.natural === "water" && closed) {
      const p = simplify(ring, 2 * UPM).slice(0, -1).flat();
      areas.push({ k: "water", p, ...(t.water === "ocean" ? { sea: 1 } : {}) });
      if (t.name) named.push({ t: t.name, p });
    } else if (t.waterway && !closed) {
      const p = simplify(ring, 2 * UPM).flat();
      rivers.push({ k: "river", w: Math.round((+t.width || RIVER_M[t.waterway] || 5) * UPM), p });
      if (t.name) named.push({ t: t.name, p });
    } else if (t.hole && closed) areas.push({ k: "land", p: ring.slice(0, -1).flat() });
    else if (t.man_made === "pier" && closed) areas.push({ k: "land", p: ring.slice(0, -1).flat(), pier: 1 });
    else if (closed && (t.leisure === "park" || t.leisure === "garden" || t.natural === "wood" || t.natural === "grassland") && area(ring.flat()) > 3000 * UPM * UPM)
      areas.push({ k: "lawn", p: simplify(ring, 3 * UPM).slice(0, -1).flat() });
  }
  const wet = areas.filter((a) => a.k === "water");
  const dry = areas.filter((a) => a.k === "land");
  const water = (x, y) => {
    if (dry.some((a) => inRing(a.p, x, y))) return 0;
    for (const a of wet) if (inRing(a.p, x, y)) return a.sea ? 2 : 1;
    for (const r of rivers) for (let i = 0; i + 3 < r.p.length; i += 2) if (segDist(x, y, r.p[i], r.p[i + 1], r.p[i + 2], r.p[i + 3]) < r.w / 2) return 1;
    return 0;
  };
  // 실제 다리: 물 위를 지나는 것만(머리 위 고가도로 · 마른 땅 다리는 뺌)
  const bridges = [];
  for (const e of els) {
    const t = e.tags ?? {};
    if (!t.highway || t.bridge !== "yes" || !e.geometry || t.highway === "trunk" || t.highway.endsWith("_link")) continue;
    const line = simplify(pts(e.geometry), 2 * UPM);
    const samples = line.slice(1).flatMap((b, i) => Array.from({ length: 9 }, (_, k) => [line[i][0] + ((b[0] - line[i][0]) * k) / 8, line[i][1] + ((b[1] - line[i][1]) * k) / 8]));
    if (!samples.some(([x, y]) => water(x, y))) continue;
    const foot = !ROAD_M[t.highway] && !t.highway.startsWith("primary");
    const w = Math.round((ROAD_M[t.highway] ?? (t.highway.startsWith("primary") ? 14 : 4)) * UPM);
    bridges.push({ k: foot ? "foot" : w >= 13 * UPM ? "major" : "road", w: Math.max(w, 30), p: line.flat(), b: 1, ...(t.name && /[가-힣]/.test(t.name) ? { n: t.name } : {}) });
  }
  return { areas, rivers, bridges, water, named };
}

/** 이름 붙은 물(천 · 만)의 이름표 자리: 가운데에서 가장 가까운 그 물 위 점 */
export function waterMarks(named, cx, cy) {
  const seen = new Set();
  const out = [];
  for (const n of named) {
    if (seen.has(n.t) || /bridge|대교/i.test(n.t)) continue;
    seen.add(n.t);
    let best = null;
    for (let i = 0; i < n.p.length; i += 2) {
      const d = Math.hypot(n.p[i] - cx, n.p[i + 1] - cy);
      if (!best || d < best.d) best = { d, x: n.p[i], y: n.p[i + 1] };
    }
    if (best) out.push({ t: n.t, x: Math.round(best.x), y: Math.round(best.y), r: 1 });
  }
  return out;
}
