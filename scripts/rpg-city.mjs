// 2D 산책 지도의 '만들어 넣은 동네'(사용자 요청: 실제 지도와 맞추지 말고 도시와 마을이 섞인 자연스러운 동네, 천 · 대교 · 부두 같은 자연 랜드마크만 지킴).
// 바둑판 거리(큰길 3줄마다) 위에, 중심(모모스 · 랜드마크)에서 멀어질수록 도심 상가 · 아파트 → 빌라 · 주택 → 마당 넓은 시골집 → 들판.
// 물(바다 · 천)은 피하고, 거리가 천을 짧게 건너면 널빤지 다리, 바다는 실제 다리만. 모든 값은 자리로 정해져 다시 만들어도 같음.
import { segDist } from "./town-geom.mjs";

const hash = (a, b, s = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
export const PITCH = [440, 320];
const AVE = 84;
const ST = 60;
const LANE = 40;
const rect = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y1].map(Math.round);
/** 화면 CityBldg 의 벽 높이 + 지붕 깊이와 같은 셈(그림이 차지하는 위쪽 높이) */
export const artH = (b) => {
  const lv = Math.max(1, b.lv);
  const wall = b.k === "house" ? 50 + (lv - 1) * 22 : b.k === "shop" ? 52 + (lv - 1) * 26 : b.k === "villa" ? 34 + lv * 26 : b.k === "apt" ? 30 + lv * 24 : b.k === "tower" ? 30 + lv * 22 : 64;
  return wall + (b.p[5] - b.p[1]) * (b.k === "house" ? 0.7 : 0.5);
};
const inBox = (x, y, [x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1;

/**
 * W · H 지도 크기, water(x, y) → 0 마른 땅 · 1 천(다리 놓을 수 있음) · 2 바다, keep = 비워 둘 상자(랜드마크 · 마당) 또는 (x, y) → 참 함수(공원),
 * park(x, y) = 공원(건물만 안 지음), bridges = 실제 다리(그 위 · 옆엔 건물 없음), cores = [x, y, 세기, 반경] 동네 중심, avoid = 피할 선분(산책 코스), anchor = 모모스 앞 가운데(바둑판을 여기에 맞춤)
 */
export function buildCity({ W, H, water, keep, cores, avoid = [], anchor, upm = 6, park = () => false, bridges = [] }) {
  const [PX, PY] = PITCH;
  const ox = (((anchor[0] - PX / 2) % PX) + PX) % PX;
  const oy = (((anchor[1] + 70) % PY) + PY) % PY;
  const xs = [];
  const ys = [];
  for (let x = ox; x <= W; x += PX) xs.push(x);
  for (let y = oy; y <= H; y += PY) ys.push(y);
  const ave = (i) => i % 3 === 1;
  const dens = (x, y) => Math.max(0, ...cores.map(([cx, cy, s, r]) => s * Math.exp(-(((x - cx) / r) ** 2 + ((y - cy) / r) ** 2))));
  const blocked = (x, y) => keep.some((b) => (typeof b === "function" ? b(x, y) : inBox(x, y, b)));
  const roads = [];
  const props = [];

  /** 한 거리(곧은 선분)를 물 · 비울 곳에서 잘라 넣고, 천을 짧게 건너는 곳은 다리로 */
  const lay = (ax, ay, bx, by, k, w) => {
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(2, Math.ceil(len / 12));
    const s = Array.from({ length: n + 1 }, (_, i) => {
      const [x, y] = [ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n];
      return { x, y, st: blocked(x, y) ? 3 : water(x, y) };
    });
    // 젖은 구간 → 천이고 짧으면(40m 안) 다리, 아니면 끊음
    for (let i = 0; i <= n; ) {
      if (s[i].st !== 1 && s[i].st !== 2) {
        i++;
        continue;
      }
      let j = i;
      while (j <= n && (s[j].st === 1 || s[j].st === 2)) j++;
      const riverOnly = s.slice(i, j).every((q) => q.st === 1);
      const span = ((j - i) * len) / n;
      const ok = riverOnly && i > 0 && j <= n && span < 40 * upm && k !== "foot";
      for (let q = Math.max(0, i - 2); q < Math.min(n + 1, j + 2); q++) s[q].br = ok ? true : s[q].br;
      if (!ok) for (let q = Math.max(0, i - 2); q < Math.min(n + 1, j + 2); q++) s[q].st = 3;
      i = j;
    }
    let run = [];
    const flush = () => {
      if (run.length > 1 && ((run.length - 1) * len) / n > 50) {
        const br = run.every((q) => q.br);
        roads.push({ k, w, p: [run[0].x, run[0].y, run.at(-1).x, run.at(-1).y].map(Math.round), ...(br ? { b: 1 } : {}) });
      }
      run = [];
    };
    for (const q of s) {
      if (q.st === 3) flush();
      else {
        if (run.length && !!run.at(-1).br !== !!q.br) {
          run.push(q);
          flush();
        }
        run.push(q);
      }
    }
    flush();
  };

  const kindAt = (d, a) => (d < 0.05 ? null : d < 0.2 ? (a ? "road" : "foot") : a ? "major" : "road");
  const widthOf = (k, a) => (k === "foot" ? LANE : a ? AVE : ST);
  xs.forEach((x, i) =>
    ys.forEach((y, j) => {
      if (i + 1 < xs.length) {
        const d = dens(x + PX / 2, y);
        const k = kindAt(d, ave(j));
        if (k && (d > 0.3 || ave(j) || hash(i, j, 1) < 0.45 + d * 2)) lay(x, y, xs[i + 1], y, k, widthOf(k, ave(j)));
      }
      if (j + 1 < ys.length) {
        const d = dens(x, y + PY / 2);
        const k = kindAt(d, ave(i));
        if (k && (d > 0.3 || ave(i) || hash(i, j, 2) < 0.45 + d * 2)) lay(x, y, x, ys[j + 1], k, widthOf(k, ave(i)));
      }
    }),
  );

  const bseg = bridges.flatMap((r) => r.p.slice(2).flatMap((_, i) => (i % 2 ? [] : [[r.p[i], r.p[i + 1], r.p[i + 2], r.p[i + 3], r.w / 2 + 40]])));
  const near = (x, y, pad) => avoid.some((s) => segDist(x, y, ...s) < pad) || bseg.some(([ax, ay, bx, by, h]) => segDist(x, y, ax, ay, bx, by) < h);
  const clear = ([x0, y0, x1, y1], pad) => {
    for (let y = y0 - pad; y <= y1 + pad; y += 24)
      for (let x = x0 - pad; x <= x1 + pad; x += 24) if (water(x, y) || blocked(x, y) || park(x, y) || near(x, y, 110)) return false;
    return true;
  };
  const bldgs = [];
  const areas = [];
  const hw = (i) => (ave(i) ? AVE : ST) / 2 + 12;
  for (let i = 0; i + 1 < xs.length; i++)
    for (let j = 0; j + 1 < ys.length; j++) {
      const inner = [xs[i] + hw(i), ys[j] + hw(j), xs[i + 1] - hw(i + 1), ys[j + 1] - hw(j + 1)];
      const [x0, y0, x1, y1] = inner;
      const d = dens((x0 + x1) / 2, (y0 + y1) / 2);
      const r = hash(i, j, 3);
      if (d < 0.07 || !clear(inner, 20)) continue;
      const bw = x1 - x0;
      const base = y1 - 14;
      const v = (n) => Math.floor(hash(i * 7 + n, j * 5, 4) * 4);
      if (d > 0.5) {
        // 도심: 가끔 광장, 아니면 벽을 맞댄 2~3채(상가 · 빌라 · 아파트, 한가운데는 고층)
        if (r < 0.1) {
          areas.push({ k: "pave", p: rect(...inner) });
          props.push({ k: "bench", x: Math.round((x0 + x1) / 2), y: Math.round(base - 20) });
          continue;
        }
        // 한 구획에 두 채까지, 사이 골목을 넉넉히(벽을 맞대 붙이지 않음). 높이는 구획 안에 들어오게 낮춤
        const n = bw > 300 && r < 0.6 ? 2 : 1;
        const cut = 0.44 + hash(i, j, 5) * 0.12;
        const spans = n === 2 ? [[x0 + 10, x0 + bw * cut - 22], [x0 + bw * cut + 22, x1 - 10]] : [[x0 + bw * 0.14, x1 - bw * 0.14]];
        spans.forEach(([a, b], q) => {
          const kr = hash(i * 3 + q, j, 6);
          const k = d > 0.82 && kr < 0.3 ? "tower" : kr < 0.55 ? "shop" : kr < 0.8 ? "apt" : "villa";
          const lv = k === "tower" ? 5 + Math.floor(kr * 6) : k === "apt" ? 4 + Math.floor(kr * 2) : k === "villa" ? 3 + Math.floor(kr * 2) : 1 + Math.floor(kr * 2);
          const depth = k === "shop" ? 100 : 120;
          bldgs.push({ p: rect(a, base - depth, b, base), lv, k, v: v(q) });
        });
      } else if (d > 0.22) {
        // 마을 가운데: 가끔 작은 공원, 아니면 빌라 · 상가 · 주택 두 채(사이 골목)
        if (r < 0.12) {
          areas.push({ k: "lawn", p: rect(...inner) });
          continue;
        }
        const m = x0 + bw * (0.45 + hash(i, j, 7) * 0.1);
        for (const [a, b, q] of [[x0 + 16, m - 26, 0], [m + 26, x1 - 16, 1]]) {
          const kr = hash(i * 3 + q, j, 8);
          const k = kr < 0.4 ? "villa" : kr < 0.65 ? "shop" : "house";
          bldgs.push({ p: rect(a, base - (k === "villa" ? 115 : 100), b, base), lv: k === "villa" ? 3 + Math.floor(kr * 3) : 1 + Math.floor(kr * 2), k, v: v(q) });
        }
      } else {
        // 바깥 마을: 마당 넓은 집 한두 채(크기 들쭉날쭉), 가끔 빈 들. 혼자 있는 집은 한쪽으로 붙여 옆에 텃밭 자리를 남김(rpg-extras yards)
        if (r < 0.22) continue;
        const two = r > 0.7 && bw > 330;
        const hwid = two ? bw * 0.36 : 140 + hash(i, j, 9) * 30;
        const yb = base - 10 - hash(j, i, 9) * 50;
        const xa = two ? x0 + 14 : hash(i, j, 10) < 0.5 ? x0 + 14 : x1 - 14 - hwid;
        bldgs.push({ p: rect(xa, yb - 100, xa + hwid, yb), lv: 1 + Math.floor(hash(i, j, 11) * 2), k: "house", v: v(0) });
        if (two) bldgs.push({ p: rect(x1 - 14 - hwid, yb - 96, x1 - 14, yb), lv: 1, k: "house", v: v(1) });
      }
    }
  // 그림이 겹치지 않게: 건물 그림 상자(바닥 + 벽 · 지붕 높이)가 비울 곳 · 다른 건물 그림과 닿으면 뺌(먼저 놓인 것이 남음)
  const art = (b) => {
    const [x0, y0, x1, y1] = [b.p[0], b.p[1], b.p[2], b.p[5]];
    return [x0 - 10, y0 - artH(b), x1 + 10, y1 + 6];
  };
  const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const boxes = keep.filter((b) => typeof b !== "function");
  const kept = [];
  for (const b of bldgs) {
    const a = art(b);
    if (boxes.some((k) => hit(a, k)) || kept.some((o) => hit(a, art(o)))) continue;
    kept.push(b);
  }
  bldgs.splice(0, bldgs.length, ...kept);
  // 큰길 가로등(도심 · 마을 가운데만, 약 30m마다 길 남쪽 보도에)
  for (const r of roads)
    if (r.k === "major" && !r.b) {
      const [ax, ay, bx, by] = r.p;
      const len = Math.hypot(bx - ax, by - ay);
      for (let t = 90; t < len - 60; t += 180) {
        const [x, y] = [ax + ((bx - ax) * t) / len, ay + ((by - ay) * t) / len];
        const [px, py] = ay === by ? [x, y + r.w / 2 + 10] : [x + r.w / 2 + 10, y];
        if (dens(px, py) > 0.25 && !water(px, py) && !blocked(px, py) && !bldgs.some((b) => inBox(px, py, [b.p[0] - 20, b.p[1] - 20, b.p[2] + 20, b.p[5] + 20])))
          props.push({ k: "lamp", x: Math.round(px), y: Math.round(py) });
      }
    }
  return { roads, bldgs, areas, props, dens, xs, ys };
}

/** 실제 다리 끝을 가장 가까운 바둑판 길목에 ㄱ자로 이음(물 위로 지나가면 안 이음) */
export function linkBridges(bridges, xs, ys, water) {
  const out = [];
  for (const r of bridges)
    for (const [ex, ey] of [r.p.slice(0, 2), r.p.slice(-2)]) {
      if (water(ex, ey)) continue;
      const nx = xs.reduce((a, b) => (Math.abs(b - ex) < Math.abs(a - ex) ? b : a), xs[0]);
      const ny = ys.reduce((a, b) => (Math.abs(b - ey) < Math.abs(a - ey) ? b : a), ys[0]);
      const p = [ex, ey, nx, ey, nx, ny].map(Math.round);
      const dry = [0, 2].every((s) => Array.from({ length: 21 }, (_, k) => [p[s] + ((p[s + 2] - p[s]) * k) / 20, p[s + 1] + ((p[s + 3] - p[s + 1]) * k) / 20]).every(([x, y]) => !water(x, y)));
      if (dry && Math.hypot(nx - ex, ny - ey) < 700) out.push({ k: r.k === "foot" ? "foot" : "road", w: r.k === "foot" ? LANE : ST, p });
    }
  return out;
}
