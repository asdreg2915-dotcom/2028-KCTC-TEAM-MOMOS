// 산책 지도 판 만들기(town-grid · town-fill)가 함께 쓰는 작은 계산들
export const mid = (p) => {
  let x = 0, y = 0;
  for (let i = 0; i < p.length; i += 2) (x += p[i]), (y += p[i + 1]);
  return [(x * 2) / p.length, (y * 2) / p.length];
};
export const area = (p) => {
  let a = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1];
  return Math.abs(a / 2);
};
export function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
/** 꺾은선 단순화(Ramer–Douglas–Peucker) */
export function simplify(pts, tol) {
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
export const hash = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** 선분이 상자를 지나가나(끝점이 안에 있거나 상자 변과 만남) */
export const crossBox = ([ax, ay, bx, by], x0, y0, x1, y1) => {
  const inB = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
  if (inB(ax, ay) || inB(bx, by)) return true;
  const cr = (p, q, r, s2) => {
    const d = (q[0] - p[0]) * (s2[1] - r[1]) - (q[1] - p[1]) * (s2[0] - r[0]);
    if (!d) return false;
    const u = ((r[0] - p[0]) * (s2[1] - r[1]) - (r[1] - p[1]) * (s2[0] - r[0])) / d;
    const v = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
    return u >= 0 && u <= 1 && v >= 0 && v <= 1;
  };
  const P = [ax, ay], Q = [bx, by];
  return cr(P, Q, [x0, y0], [x1, y0]) || cr(P, Q, [x1, y0], [x1, y1]) || cr(P, Q, [x0, y1], [x1, y1]) || cr(P, Q, [x0, y0], [x0, y1]);
};

/** 바둑판 변(h:i:j · v:i:j → 길 종류)을 같은 종류끼리 이어 한 줄씩. 만들어 넣은 뒷골목(alley)은 foot + a:1 */
export function edgesToRoads(edges, { rows, cols, S, upm, bridge, width }) {
  const roads = [];
  for (const h of [true, false]) {
    const [A, B] = h ? [rows + 1, cols] : [cols + 1, rows];
    for (let line = 0; line < A; line++) {
      let run = null;
      const flush = () => {
        if (!run) return;
        const k = run.k;
        const w = Math.round(width[k] * upm);
        const p = h ? [run.s * S, line * S, run.e * S, line * S] : [line * S, run.s * S, line * S, run.e * S];
        roads.push({ k: k === "alley" ? "foot" : k, w, p, ...(run.b ? { b: 1 } : {}), ...(k === "alley" ? { a: 1 } : {}) });
        run = null;
      };
      for (let s = 0; s < B; s++) {
        const [i, j] = h ? [s, line] : [line, s];
        const k = edges.get(`${h ? "h" : "v"}:${i}:${j}`);
        const b = k && bridge(h, i, j);
        if (k && run && run.k === k && run.b === b) run.e = s + 1;
        else { flush(); if (k) run = { k, b, s, e: s + 1 }; }
      }
      flush();
    }
  }

  return roads;
}
