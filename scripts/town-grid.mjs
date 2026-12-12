// 산책 지도 '판' 만들기(사용자 요청: 건물은 정면을 보는데 길이 사선이라 엉망 → 지도를 다시):
// 실물 길 · 물 · 공원 · 건물을 32m 바둑판에 맞춰 옛 2D RPG 마을처럼 다시 짠다.
//  - 길: 실물 길을 단순하게 줄인 뒤 꼭짓점을 바둑판 점에 붙이고, 사선은 ㄱ자로 꺾어 가로 · 세로 줄만 남김
//  - 바다 · 강(물 면): 실제 해안선 그대로(사용자 요청: 해안선 굴곡 · 바다 방향 유지). 칸은 건물 · 골목 자리 고르기에만 씀
//  - 다리: 물 위 구간은 실제 모양 그대로(비스듬해도), 땅에 닿으면 가까운 바둑판 점으로 이음. 다리 옆 보도(foot)는 다리에 합침
//  - 공원 · 모래: 칸마다 절반 넘게 덮이면 그 칸 전체
//  - 건물: 칸(구획) 하나에 1~2채, 정해 둔 자리(구획 남쪽, 길을 보는 쪽)에만 → 절대 겹치지 않음.
//    그 칸 안 실물 건물 중 모모스 → 가게 이름 → 공공 · 종교 → 큰 것 순으로 고르고 종류 · 층수 · 이름은 그대로
import { inPoly } from "./osm-decor.mjs";

const mid = (p) => {
  let x = 0, y = 0;
  for (let i = 0; i < p.length; i += 2) (x += p[i]), (y += p[i + 1]);
  return [(x * 2) / p.length, (y * 2) / p.length];
};
const area = (p) => {
  let a = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1];
  return Math.abs(a / 2);
};
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
/** 꺾은선 단순화(Ramer–Douglas–Peucker) */
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  let best = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = segDist(pts[i][0], pts[i][1], ...pts[0], ...pts[pts.length - 1]);
    if (d > best) [best, at] = [d, i];
  }
  if (best <= tol) return [pts[0], pts[pts.length - 1]];
  return [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)];
}

/** 자리로 정하는 0~1 값(새로고침 · 다시 만들기에도 같음) */
const hash = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const RANK = { major: 3, road: 2, foot: 1 };
const WIDTH_M = { major: 8, road: 6, foot: 3, river: 14 };

export function gridTown(world, upm) {
  const S = 32 * upm;
  const cols = Math.floor(world.w / S);
  const rows = Math.floor(world.h / S);
  const W = cols * S, H = rows * S;
  const water = world.areas.filter((a) => a.k === "water");
  const land = world.areas.filter((a) => a.k === "land");
  const rivers = world.roads.filter((r) => r.k === "river");
  const wetAt = (x, y) =>
    (water.some((a) => inPoly(a.p, x, y)) && !land.some((a) => inPoly(a.p, x, y))) ||
    rivers.some((r) => { for (let i = 0; i + 3 < r.p.length; i += 2) if (segDist(x, y, ...r.p.slice(i, i + 4)) < r.w / 2) return true; return false; });
  const kindAt = (x, y) => world.areas.findLast((a) => ["lawn", "forest", "sand"].includes(a.k) && inPoly(a.p, x, y))?.k;

  // 1) 칸 종류
  const cell = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const tally = { water: 0, lawn: 0, forest: 0, sand: 0 };
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 4; b++) {
          const x = (i + (a + 0.5) / 4) * S, y = (j + (b + 0.5) / 4) * S;
          if (wetAt(x, y)) tally.water++;
          else { const k = kindAt(x, y); if (k) tally[k]++; }
        }
      const top = Object.entries(tally).sort((a, z) => z[1] - a[1])[0];
      cell.push(top[1] >= 8 ? top[0] : "land");
    }
  const at = (i, j) => (i < 0 || j < 0 || i >= cols || j >= rows ? "edge" : cell[j * cols + i]);

  // 2) 길 → 바둑판 변(가로 h:i:j = (i,j)-(i+1,j), 세로 v:i:j = (i,j)-(i,j+1))
  const edges = new Map();
  // 변 가운데가 실제 물 위면 길을 깔지 않음(해안선을 넘는 바둑판 길 막기)
  const edgeWet = (key) => {
    const [h, i, j] = key.split(":");
    const [x, y] = h === "h" ? [(+i + 0.5) * S, +j * S] : [+i * S, (+j + 0.5) * S];
    const [dx, dy] = h === "h" ? [S / 2, 0] : [0, S / 2];
    return wetAt(x, y) || wetAt(x - dx, y - dy) || wetAt(x + dx, y + dy);
  };
  const put = (key, k) => {
    if (k !== "river" && edgeWet(key)) return;
    const old = edges.get(key);
    if (old === "river") return;
    if (k === "river" || !old || RANK[k] > RANK[old]) edges.set(key, k);
  };
  const walk = (a, b, k) => {
    let [i, j] = a;
    while (i !== b[0]) { const n = i + Math.sign(b[0] - i); put(`h:${Math.min(i, n)}:${j}`, k); i = n; }
    while (j !== b[1]) { const n = j + Math.sign(b[1] - j); put(`v:${i}:${Math.min(j, n)}`, k); j = n; }
  };
  const walkY = (a, b, k) => {
    let [i, j] = a;
    while (j !== b[1]) { const n = j + Math.sign(b[1] - j); put(`v:${i}:${Math.min(j, n)}`, k); j = n; }
    while (i !== b[0]) { const n = i + Math.sign(b[0] - i); put(`h:${Math.min(i, n)}:${j}`, k); i = n; }
  };
  const snap = ([x, y]) => [Math.max(0, Math.min(cols, Math.round(x / S))), Math.max(0, Math.min(rows, Math.round(y / S)))];
  // 2-0) 다리: 물 위 구간은 실제 선 그대로 남기고(+ 땅 쪽 끝을 바둑판 점까지), 땅 위 구간만 아래에서 바둑판에 붙임
  const bridges = [];
  const BRIDGE = (r) => r.b && (r.k === "major" || r.k === "road");
  const bridgeRoads = world.roads.filter(BRIDGE);
  const nearBridge = (r) => {
    const [x, y] = [r.p[Math.floor(r.p.length / 4) * 2], r.p[Math.floor(r.p.length / 4) * 2 + 1]];
    return bridgeRoads.some((b) => { for (let i = 0; i + 3 < b.p.length; i += 2) if (segDist(x, y, ...b.p.slice(i, i + 4)) < 25 * upm) return true; return false; });
  };
  const landParts = [];
  for (const r of bridgeRoads) {
    const pts = [];
    for (let i = 0; i + 3 < r.p.length; i += 2) {
      const [ax, ay, bx, by] = r.p.slice(i, i + 4);
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / (2 * upm)));
      for (let k = 0; k < n; k++) pts.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
    }
    pts.push(r.p.slice(-2));
    let run = null;
    const flush = () => {
      if (!run) return;
      if (run.wet) {
        const line = simplify(run.pts, 2 * upm);
        // 땅 쪽 끝 → 가장 가까운 바둑판 점(지도 가장자리 쪽 끝은 그대로)
        const tie = (q) => (q[0] > 2 && q[1] > 2 && q[0] < W - 2 && q[1] < H - 2 ? snap(q).map((v) => v * S) : null);
        const a = tie(line[0]), z = tie(line.at(-1));
        const all = [...(a ? [a] : []), ...line, ...(z ? [z] : [])];
        bridges.push({ k: r.k, w: Math.round(WIDTH_M[r.k] * upm), p: all.flat().map(Math.round), b: 1 });
      } else if (run.pts.length > 1) landParts.push({ ...r, b: undefined, p: run.pts.flat() });
      run = null;
    };
    for (const q of pts) {
      const w = wetAt(...q);
      if (run && run.wet === w) run.pts.push(q);
      else { const last = run?.pts.at(-1); flush(); run = { wet: w, pts: last ? [last, q] : [q] }; }
    }
    flush();
  }
  const plain = world.roads.filter((r) => !BRIDGE(r) && (r.k === "major" || r.k === "road" || (r.k === "foot" && !(r.b && nearBridge(r)))));
  for (const r of [...rivers, ...landParts, ...plain]) {
    const pts = [];
    for (let i = 0; i < r.p.length; i += 2) pts.push([r.p[i], r.p[i + 1]]);
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (r.k === "foot" && len < 50 * upm) continue;
    const nodes = simplify(pts, S * 0.45).map(snap);
    for (let n = 1; n < nodes.length; n++) {
      const [a, b] = [nodes[n - 1], nodes[n]];
      if (a[0] === b[0] && a[1] === b[1]) continue;
      // ㄱ자 꺾기: 실물 선 가운데에 더 가까운 모퉁이로
      const m = [(pts[0][0] + pts[pts.length - 1][0]) / 2 / S, (pts[0][1] + pts[pts.length - 1][1]) / 2 / S];
      const c1 = Math.hypot(b[0] - m[0], a[1] - m[1]);
      const c2 = Math.hypot(a[0] - m[0], b[1] - m[1]);
      (c1 <= c2 ? walk : walkY)(a, b, r.k);
    }
  }

  // 2-1) 실물 길이 없는 구획 둘레엔 좁은 골목(foot)을 깔아 모든 구획이 길에 둘러싸이게(옛 RPG 마을처럼)
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i < cols; i++) if (at(i, j - 1) === "land" || at(i, j) === "land") put(`h:${i}:${j}`, "foot");
  for (let i = 0; i <= cols; i++)
    for (let j = 0; j < rows; j++) if (at(i - 1, j) === "land" || at(i, j) === "land") put(`v:${i}:${j}`, "foot");

  // 3) 같은 종류로 이어진 변을 한 줄로
  const roads = [];
  const bridge = (h, i, j) => (h ? [at(i, j - 1), at(i, j)] : [at(i - 1, j), at(i, j)]).every((c) => c === "water" || c === "edge");
  for (const h of [true, false]) {
    const [A, B] = h ? [rows + 1, cols] : [cols + 1, rows];
    for (let line = 0; line < A; line++) {
      let run = null;
      const flush = () => {
        if (!run) return;
        const k = run.k;
        const w = Math.round(WIDTH_M[k] * upm);
        const p = h ? [run.s * S, line * S, run.e * S, line * S] : [line * S, run.s * S, line * S, run.e * S];
        roads.push({ k, w, p, ...(run.b && k !== "river" ? { b: 1 } : {}) });
        run = null;
      };
      for (let s = 0; s < B; s++) {
        const [i, j] = h ? [s, line] : [line, s];
        const k = edges.get(`${h ? "h" : "v"}:${i}:${j}`);
        const b = k && k !== "river" && bridge(h, i, j);
        if (k && run && run.k === k && run.b === b) run.e = s + 1;
        else { flush(); if (k) run = { k, b, s, e: s + 1 }; }
      }
      flush();
    }
  }

  // 4) 면: 같은 종류 칸을 가로로 이어 사각형
  const areas = [];
  const FILL = { lawn: "lawn", forest: "forest", sand: "sand" };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; ) {
      const k = FILL[at(i, j)];
      let e = i + 1;
      while (k && FILL[at(e, j)] === k) e++;
      if (k) areas.push({ k, p: [i * S, j * S, e * S, j * S, e * S, (j + 1) * S, i * S, (j + 1) * S] });
      i = e;
    }
  const ring = (p) => { const pts = []; for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]]); return pts; };
  const realWater = [
    ...water.map((a) => ({ ...a, sea: 1, p: simplify([...ring(a.p), ring(a.p)[0]], 2 * upm).slice(0, -1).flat().map(Math.round) })),
    ...land.map((a) => ({ ...a, p: a.p.map(Math.round) })),
  ];

  // 5) 건물: 구획마다 정해진 자리(남쪽 길을 보는 쪽)
  const M = 30; // 바둑판 선(길 가운데)에서 띄우는 거리
  const DEPTH = 54;
  const inner = S - 2 * M;
  const byCell = new Map();
  for (const b of world.bldgs) {
    const [x, y] = mid(b.p);
    const i = Math.floor(x / S), j = Math.floor(y / S);
    if (at(i, j) !== "land") continue;
    const key = j * cols + i;
    (byCell.get(key) ?? byCell.set(key, []).get(key)).push(b);
  }
  const score = (b) => (b.k === "momos" ? 1e9 : 0) + (b.s ? 1e8 : 0) + (["civic", "church", "temple"].includes(b.k) ? 1e7 : 0) + area(b.p);
  const BIG = new Set(["momos", "apt", "tower", "factory", "shed", "civic", "church"]);
  const bldgs = [];
  let start = null;
  for (const [key, list] of [...byCell].sort((a, z) => a[0] - z[0])) {
    const i = key % cols, j = Math.floor(key / cols);
    list.sort((a, z) => score(z) - score(a));
    const y1 = (j + 1) * S - M, y0 = y1 - DEPTH;
    const x0 = i * S + M;
    const first = list[0];
    const big = BIG.has(first.k) || area(first.p) > 500 * upm * upm;
    const one = big || list.length === 1;
    const rect = (b, a, z) => ({ ...b, p: [a, y0, z, y0, z, y1, a, y1].map(Math.round) });
    // 모양 번호(v 0~3): 같은 건물은 늘 같은 모양, 바로 왼쪽 건물과 같은 종류 · 모양이면 다음 번호로(반복 줄이기)
    const shape = (b, cx) => {
      let v = Math.floor(hash(cx, j) * 4);
      const left = bldgs.findLast((o) => o.row === j);
      if (left && left.k === b.k && left.v === v) v = (v + 1) % 4;
      return v;
    };
    // 해안선이 구획을 비스듬히 자르면 물에 잠기는 자리엔 안 세움(모모스는 물가에서 조금 안쪽으로 줄여서라도 세움)
    const dry = (a, z) => [[a, y0], [z, y0], [a, y1], [z, y1], [(a + z) / 2, (y0 + y1) / 2]].every(([x, y]) => !wetAt(x, y));
    if (!dry(x0, x0 + inner) && first.k !== "momos") {
      if (list.length > 1 && dry(x0 + (inner + 12) / 2, x0 + inner)) bldgs.push({ ...rect(first, x0 + (inner + 12) / 2, x0 + inner), v: shape(first, i), row: j });
      else if (dry(x0, x0 + (inner - 12) / 2)) bldgs.push({ ...rect(first, x0, x0 + (inner - 12) / 2), v: shape(first, i), row: j });
      continue;
    }
    if (one) {
      const v = shape(first, i);
      // 혼자 선 건물은 모양 번호대로 폭이 다름: 넓적 · 보통 · 좁고 높은 · 조금 좁은
      const pad = first.k === "momos" ? -6 : big ? (v === 2 ? inner * 0.12 : 0) : inner * [0.02, 0.1, 0.24, 0.16][v];
      bldgs.push({ ...rect(first, x0 + pad, x0 + inner - pad), v, row: j, ...(big && first.k === "shop" ? { lv: Math.max(first.lv, 3) } : {}) });
    }
    else {
      // 둘이면 나누는 비율도 구획마다 다르게(4:6 · 5:5 · 6:4)
      const r = [0.4, 0.5, 0.6][Math.floor(hash(j, i) * 3)];
      const cut = (inner - 12) * r;
      bldgs.push({ ...rect(first, x0, x0 + cut), v: shape(first, i), row: j });
      bldgs.push({ ...rect(list[1], x0 + cut + 12, x0 + inner), v: shape(list[1], i + 0.5), row: j });
    }
    if (first.k === "momos") start = [Math.round(x0 + inner / 2), Math.round((j + 1) * S + 44)];
  }

  // 6) 빈 구획 = 작은 정원(잔디 + 나무 둘), 건물 있는 구획은 뒤쪽 빈 땅에 나무 하나 — 빈 베이지 땅을 줄임
  const gardens = [];
  const rnd = (a, b) => {
    const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      if (at(i, j) !== "land") continue;
      const x0 = i * S + M, y0 = j * S + M, x1 = (i + 1) * S - M, y1 = (j + 1) * S - M;
      if ([[x0, y0], [x1, y0], [x0, y1], [x1, y1]].some(([x, y]) => wetAt(x, y))) continue;
      if (!byCell.has(j * cols + i)) {
        areas.push({ k: "lawn", p: [x0, y0, x1, y0, x1, y1, x0, y1] });
        gardens.push(Math.round(x0 + inner * 0.28), Math.round(y0 + inner * 0.45), Math.round(x0 + inner * 0.72), Math.round(y0 + inner * 0.85));
      } else if (rnd(i, j) < 0.45) gardens.push(Math.round(x0 + inner * (rnd(j, i) < 0.5 ? 0.15 : 0.85)), Math.round(y0 + 26));
    }

  for (const b of bldgs) delete b.row;
  return { ...world, gardens, w: W, h: H, start: start ?? [Math.round(W / 2 / S) * S, Math.round(H / 2 / S) * S], areas: [...areas, ...realWater], roads: [...roads, ...bridges], bldgs };
}
