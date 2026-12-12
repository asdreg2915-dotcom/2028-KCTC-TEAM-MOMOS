// 산책 지도 실물 데이터에 귀여운 소품 얹기(항상 같은 결과가 나오게 좌표로 정한 난수):
// OSM 나무 · 벤치 · 정류장 · 가로등 + 공원 · 숲에 나무 심기, 큰길 가로수, 바다에 배, 이름 글자.
const rnd = (x, y) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export function inPoly(p, x, y) {
  let c = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [p[i], p[i + 1], p[j], p[j + 1]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

const bbox = (p) => {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 2) [x0, y0, x1, y1] = [Math.min(x0, p[i]), Math.min(y0, p[i + 1]), Math.max(x1, p[i]), Math.max(y1, p[i + 1])];
  return [x0, y0, x1, y1];
};

export function decorate(world, nodes, named) {
  const { w: W, h: H, upm, areas, roads, bldgs } = world;
  const bb = bldgs.map((b) => bbox(b.p));
  const onBldg = (x, y) => bldgs.some((b, i) => x > bb[i][0] - 8 && x < bb[i][2] + 8 && y > bb[i][1] - 8 && y < bb[i][3] + 8 && inPoly(b.p, x, y));
  const onRoad = (x, y, pad = 0) =>
    roads.some((r) => {
      for (let i = 0; i + 3 < r.p.length; i += 2) if (segDist(x, y, r.p[i], r.p[i + 1], r.p[i + 2], r.p[i + 3]) < r.w / 2 + pad) return true;
      return false;
    });
  const water = areas.filter((a) => a.k === "water");
  const inWater = (x, y) => water.some((a) => inPoly(a.p, x, y)) && !areas.some((a) => a.k === "land" && inPoly(a.p, x, y));
  const free = (x, y) => x > 20 && y > 20 && x < W - 20 && y < H - 20 && !onBldg(x, y) && !inWater(x, y) && !onRoad(x, y, 12);

  const trees = [];
  const props = [];
  const plant = (x, y) => free(x, y) && trees.push(Math.round(x), Math.round(y));
  for (const { t, p } of nodes) {
    const [x, y] = p;
    if (t.natural === "tree") plant(x, y);
    else if (t.amenity === "bench" && free(x, y)) props.push({ k: "bench", x, y });
    else if (t.amenity === "vending_machine" && free(x, y)) props.push({ k: "vending", x, y });
    else if (t.amenity === "waste_basket" && free(x, y)) props.push({ k: "trash", x, y });
    else if (t.highway === "bus_stop" && free(x, y)) props.push({ k: "busstop", x, y });
    else if (t.highway === "street_lamp" && free(x, y)) props.push({ k: "lamp", x, y });
  }
  // 공원 · 숲: 격자에 흔들어 심기(숲은 촘촘히)
  for (const a of areas.filter((a) => a.k === "lawn" || a.k === "forest")) {
    const [x0, y0, x1, y1] = bbox(a.p);
    const gap = (a.k === "forest" ? 7 : 13) * upm;
    for (let y = y0 + gap / 2; y < y1; y += gap)
      for (let x = x0 + gap / 2; x < x1; x += gap) {
        const jx = x + (rnd(x, y) - 0.5) * gap * 0.8;
        const jy = y + (rnd(y, x) - 0.5) * gap * 0.8;
        if (inPoly(a.p, jx, jy) && rnd(jx, jy) < (a.k === "forest" ? 0.9 : 0.45)) plant(jx, jy);
      }
  }
  // 큰길 가로수: 길 양옆으로 14m 마다
  for (const r of roads.filter((r) => r.k === "major" || r.k === "road")) {
    if (r.k === "road" && r.w < 6 * upm) continue;
    for (let i = 0; i + 3 < r.p.length; i += 2) {
      const [ax, ay, bx, by] = r.p.slice(i, i + 4);
      const len = Math.hypot(bx - ax, by - ay);
      const nx = -(by - ay) / (len || 1);
      const ny = (bx - ax) / (len || 1);
      for (let s = 7 * upm; s < len; s += 14 * upm) {
        const cx = ax + ((bx - ax) * s) / len;
        const cy = ay + ((by - ay) * s) / len;
        for (const side of [-1, 1]) plant(cx + nx * side * (r.w / 2 + 2.5 * upm), cy + ny * side * (r.w / 2 + 2.5 * upm));
      }
    }
  }
  // 바다에 배 몇 척
  for (const a of water.filter((a) => a.sea)) {
    const [x0, y0, x1, y1] = bbox(a.p);
    let n = 0;
    for (let k = 0; k < 400 && n < 5; k++) {
      const x = x0 + rnd(k, 7) * (x1 - x0);
      const y = y0 + rnd(7, k) * (y1 - y0);
      if (inWater(x, y) && !onRoad(x, y, 30 * upm) && inWater(x + 120, y) && inWater(x - 120, y)) {
        props.push({ k: n % 3 === 0 ? "ship" : "boat", x: Math.round(x), y: Math.round(y) });
        n++;
      }
    }
  }

  // 이름 글자: 길 이름은 가장 긴 구간 가운데, 공원 · 물 이름은 가운데. 같은 이름은 한 번
  const labels = [];
  const seen = new Set();
  for (const l of named) {
    if (seen.has(l.name)) continue;
    let at;
    if (l.area) {
      const xs = l.pts.map((p) => p[0]);
      const ys = l.pts.map((p) => p[1]);
      at = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    } else {
      let best = 0;
      for (let i = 0; i < l.pts.length - 1; i++) {
        const d = Math.hypot(l.pts[i + 1][0] - l.pts[i][0], l.pts[i + 1][1] - l.pts[i][1]);
        if (d > best) [best, at] = [d, [(l.pts[i][0] + l.pts[i + 1][0]) / 2, (l.pts[i][1] + l.pts[i + 1][1]) / 2]];
      }
      if (best < 40 * upm) continue;
    }
    if (!at || at[0] < 80 || at[1] < 60 || at[0] > W - 80 || at[1] > H - 60) continue;
    if (labels.some((o) => Math.hypot(o.x - at[0], o.y - at[1]) < 60 * upm)) continue;
    seen.add(l.name);
    labels.push({ x: Math.round(at[0]), y: Math.round(at[1]), t: l.name });
  }
  for (const b of bldgs) if (b.n && b.k === "momos") labels.push({ x: Math.round((bbox(b.p)[0] + bbox(b.p)[2]) / 2), y: bbox(b.p)[1] - 10, t: "MOMOS COFFEE" });
  return { trees, props, labels: labels.slice(0, 24) };
}
