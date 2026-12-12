// 산책 지도 실물 데이터용 도형 도우미: 조각난 길(way)을 고리로 잇기, 해안선으로 바다 면 만들기.

const key = (p) => `${p[0]},${p[1]}`;

/** 끝점이 맞닿은 선들을 이어 붙인다(방향은 첫 선을 따름, 필요하면 뒤집음) */
export function joinChains(lines, flip = true) {
  const rest = lines.map((l) => [...l]);
  const out = [];
  while (rest.length) {
    let cur = rest.shift();
    let grown = true;
    while (grown && key(cur[0]) !== key(cur.at(-1))) {
      grown = false;
      for (let i = 0; i < rest.length; i++) {
        const l = rest[i];
        if (key(l[0]) === key(cur.at(-1))) cur = cur.concat(l.slice(1));
        else if (key(l.at(-1)) === key(cur[0])) cur = l.concat(cur.slice(1));
        else if (flip && key(l.at(-1)) === key(cur.at(-1))) cur = cur.concat([...l].reverse().slice(1));
        else if (flip && key(l[0]) === key(cur[0])) cur = [...l].reverse().concat(cur.slice(1));
        else continue;
        rest.splice(i, 1);
        grown = true;
        break;
      }
    }
    out.push(cur);
  }
  return out;
}

/** 여러 조각의 바깥 고리(닫힌 것만) */
export const joinRings = (lines) => joinChains(lines).filter((r) => r.length > 3 && key(r[0]) === key(r.at(-1))).map((r) => r.slice(0, -1));

/** 화면 기준 시계 방향 둘레 위치(위 → 오른쪽 → 아래 → 왼쪽) */
function perim(p, W, H) {
  const [x, y] = p;
  const e = 0.5;
  if (y <= e) return x;
  if (x >= W - e) return W + y;
  if (y >= H - e) return W + H + (W - x);
  return 2 * W + H + (H - y);
}

/** 선분 a→b 가 상자 안에 들어오는 구간 [t0, t1] (Liang–Barsky), 없으면 null */
function clip(a, b, W, H) {
  let t0 = 0;
  let t1 = 1;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0]], [dx, W - a[0]], [-dy, a[1]], [dy, H - a[1]]]) {
    if (p === 0) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
    }
  }
  return t0 <= t1 ? [t0, t1] : null;
}
const lerp = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t)];

/** 선을 상자 안 조각들로 자른다. 조각마다 들어온 점 · 나간 점이 상자 테두리 위 */
function pieces(chain, W, H) {
  const out = [];
  let cur = null;
  for (let i = 0; i < chain.length - 1; i++) {
    const a = chain[i];
    const b = chain[i + 1];
    const c = clip(a, b, W, H);
    if (!c) continue;
    const p0 = lerp(a, b, c[0]);
    const p1 = lerp(a, b, c[1]);
    if (!cur) cur = [p0];
    cur.push(p1);
    if (c[1] < 1) {
      out.push(cur);
      cur = null;
    }
  }
  if (cur) out.push(cur);
  return out.filter((p) => p.length > 1);
}

/**
 * 해안선(OSM: 걸어가는 방향 왼쪽이 땅, 오른쪽이 물)으로 상자 안 바다 면을 만든다.
 * 나간 점에서 테두리를 시계 방향으로 따라 다음 들어온 점까지 이어 닫는다.
 * 상자 안에서 닫힌 해안선 고리는 섬(땅).
 */
export function coastWater(ways, W, H) {
  const chains = joinChains(ways, false);
  const land = [];
  const ps = [];
  for (const ch of chains) {
    const closed = key(ch[0]) === key(ch.at(-1));
    const inside = ch.every(([x, y]) => x > 0 && y > 0 && x < W && y < H);
    if (closed && inside) land.push(ch.slice(0, -1).flat());
    else ps.push(...pieces(ch, W, H));
  }
  const L = 2 * (W + H);
  const corners = [[W, [W, 0]], [W + H, [W, H]], [2 * W + H, [0, H]], [L, [0, 0]]];
  const items = ps.map((pts) => ({ pts, tin: perim(pts[0], W, H), tout: perim(pts.at(-1), W, H), used: false }));
  const water = [];
  for (const first of items) {
    if (first.used) continue;
    let poly = [];
    let cur = first;
    for (let guard = 0; guard < items.length + 1; guard++) {
      cur.used = true;
      poly = poly.concat(cur.pts);
      const from = cur.tout;
      let next = null;
      let best = Infinity;
      for (const it of items) {
        if (it.used && it !== first) continue;
        const d = (it.tin - from + L) % L;
        if (d < best) [best, next] = [d, it];
      }
      corners
        .map(([t, pt]) => ({ d: (t - from + L) % L, pt }))
        .filter((c) => c.d > 0 && c.d < best)
        .sort((x, y) => x.d - y.d)
        .forEach((c) => poly.push(c.pt));
      if (!next || next === first) break;
      cur = next;
    }
    water.push(poly.flat());
  }
  return { water, land };
}
