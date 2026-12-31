// 2D 산책 동네 다듬기: 강 · 바다 물가를 따라가는 둔치 흙길, 매장 없는 곳의 산책 코스(시작 → 물가 → 벤치), 집 마당(텃밭 · 울타리 · 우물).
// 물가 모양은 실제 자료(rpg-nature) 그대로이고, 길 · 벤치 · 마당은 만들어 넣은 연출(실재 시설이 아니라 이름을 붙이지 않음).
import { artH } from "./rpg-city.mjs";
import { segDist } from "./town-geom.mjs";

const hash = (a, b, s = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** 물가에서 둔치길 가운데까지 · 길 폭 · 찻길 옆 보도 폭(RpgGround SIDE) */
const BANK = 88;
const LANE = 44;
const SIDE = 18;

/** 물 면 테두리를 땅 쪽으로 BANK 만큼 민 선들(지도 밖 · 다른 물에 걸리는 곳에서 끊음). 물 둘레를 도는 차례 그대로 */
export function bankLines(areas, water, W, H) {
  const lines = [];
  for (const { p } of areas.filter((a) => a.k === "water")) {
    const n = p.length / 2;
    const at = (i) => [p[((i + n) % n) * 2], p[((i + n) % n) * 2 + 1]];
    const turn = Math.sign(p.reduce((s, _, i) => (i % 2 ? s : s + p[i] * at(i / 2 + 1)[1] - at(i / 2 + 1)[0] * p[i + 1]), 0)) || 1;
    const normal = (i) => {
      const [[ax, ay], [bx, by]] = [at(i), at(i + 1)];
      const l = Math.hypot(bx - ax, by - ay) || 1;
      return [((by - ay) / l) * turn, (-(bx - ax) / l) * turn];
    };
    let run = [];
    const flush = () => {
      if (run.length > 1) lines.push(run);
      run = [];
    };
    const ok = ([x, y]) => x > -60 && y > -60 && x < W + 60 && y < H + 60 && !water(x, y);
    // 꼭짓점마다 두 변의 바깥 방향을 섞어 밀고(모서리는 1.6배까지), 변을 잘게 나눠 디딜 수 있는 곳만 이음
    const push = (i) => {
      const [[ax, ay], [bx, by]] = [normal(i - 1), normal(i)];
      const k = BANK * Math.min(1.6, 2 / Math.max(0.5, Math.hypot(ax + bx, ay + by) ** 2));
      return [at(i)[0] + (ax + bx) * k, at(i)[1] + (ay + by) * k];
    };
    for (let i = 0; i < n; i++) {
      const [a, b] = [push(i), push(i + 1)];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 24));
      for (let s = 0; s < steps; s++) {
        const q = [a[0] + ((b[0] - a[0]) * s) / steps, a[1] + ((b[1] - a[1]) * s) / steps];
        if (ok(q)) run.push(q);
        else flush();
      }
    }
    flush();
  }
  return lines;
}

/** 한 줄로 늘어선 점들은 양 끝만 남김 */
export function straighten(line) {
  const out = [line[0]];
  for (let i = 1; i + 1 < line.length; i++) {
    const [a, b, c] = [out.at(-1), line[i], line[i + 1]];
    if (segDist(...b, ...a, ...c) > 1.5) out.push(b);
  }
  out.push(line.at(-1));
  return out.map((q) => q.map(Math.round));
}

/** 둔치 흙길(천 양쪽) */
export const bankRoads = (lines, min = 500) =>
  lines.filter((l) => l.length * 24 > min).map((l) => ({ k: "foot", w: LANE, p: straighten(l).flat() }));

/** 산책 코스: 시작에서 가장 가까운 물가 길로 나가, dir 쪽으로 len 만큼 따라간 끝에 벤치. look = 앉으면 카메라가 보여 주는 쪽(물 쪽) */
export function strollAlong(lines, start, { dir, len, side }, roads) {
  let best = null;
  for (const l of lines) l.forEach((q, i) => {
    const d = Math.hypot(q[0] - start[0], q[1] - start[1]);
    if (!best || d < best.d) best = { d, l, i };
  });
  const way = [];
  for (let i = best.i; i >= 0 && i < best.l.length && way.length * 24 < len; i += dir) way.push(best.l[i]);
  // 벤치 자리(폭 132)가 찻길 · 보도에 걸리면 코스를 그만큼 줄임
  const gap = roadGap(roads.filter((q) => q.k !== "river"));
  const clear = ([x, y]) => [-66, 0, 66].every((dx) => [-64, -30, 0, 10].every((dy) => gap(x + dx, y + side * 70 + dy) > 12));
  while (way.length > 6 && !clear(way.at(-1))) way.pop();
  const bank = straighten(way);
  const [ex, ey] = bank.at(-1);
  // 벤치는 길에서 물 반대쪽 풀밭으로 비켜 놓음(지나는 길을 막지 않게)
  const bench = { x: ex, y: ey + side * 70, look: [ex, ey - side * 260] };
  return { route: [start, ...bank], bench, names: [] };
}

/** 길 가장자리(찻길은 보도까지)에서 떨어진 거리(길 위면 음수) */
function roadGap(roads) {
  const segs = roads.flatMap((r) => r.p.slice(2).flatMap((_, i) => (i % 2 ? [] : [[r.p[i], r.p[i + 1], r.p[i + 2], r.p[i + 3], r.w / 2 + (r.k === "foot" ? 0 : SIDE)]])));
  return (x, y) => Math.min(Infinity, ...segs.map(([ax, ay, bx, by, h]) => segDist(x, y, ax, ay, bx, by) - h));
}

/** 코스 가로등 중 길 한가운데 선 것 · 다른 소품에 바짝 붙은 것은 뺌 */
export function tidyLamps(lamps, roads, others) {
  const gap = roadGap(roads);
  const kept = [];
  for (const q of lamps) if (gap(q.x, q.y) > 2 && ![...others, ...kept].some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 100)) kept.push(q);
  return kept;
}

/** 마당 있는 집: 집 옆 빈자리에 텃밭 + 앞 울타리, 가끔 우물. 돌려줌: props · 비켜 갈 자리(꾸미기용 네모) */
export function yards({ bldgs, roads, water, blocked, dens, avoid, props }) {
  const gap = roadGap(roads);
  const arts = bldgs.map((b) => [b.p[0] - 12, b.p[5] - artH(b), b.p[2] + 12, b.p[5] + 6]);
  const out = [];
  const taken = [];
  const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const open = (r) => {
    if (arts.some((a) => hit(a, r)) || taken.some((a) => hit(a, r))) return false;
    if (props.some((q) => q.x > r[0] - 30 && q.x < r[2] + 30 && q.y > r[1] - 10 && q.y < r[3] + 30)) return false;
    for (let x = r[0]; x <= r[2] + 1; x += (r[2] - r[0]) / 4)
      for (let y = r[1]; y <= r[3] + 1; y += (r[3] - r[1]) / 3)
        if (water(x, y) || blocked(x, y) || gap(x, y) < 8 || avoid.some((s) => segDist(x, y, ...s) < 70)) return false;
    return true;
  };
  for (const b of bldgs) {
    if (b.k !== "house") continue;
    const [x0, x1, base] = [b.p[0], b.p[2], b.p[5]];
    const r = hash(x0, base, 21);
    if (dens((x0 + x1) / 2, base) > 0.5 || r > 0.8) continue;
    for (const s of r < 0.4 ? [1, -1] : [-1, 1]) {
      const cx = Math.round(s > 0 ? x1 + 84 : x0 - 84);
      const plot = [cx - 62, base - 84, cx + 62, base + 10];
      const wx = Math.round(s > 0 ? x1 + 56 : x0 - 56);
      const small = [wx - 34, base - 60, wx + 34, base + 6];
      // 넷 중 하나쯤은 텃밭 대신 우물, 텃밭 자리가 모자란 집도 우물
      const well = hash(base, x0, 22) < 0.28;
      if (!well && open(plot)) {
        out.push({ k: "garden", x: cx, y: base - 74 }, { k: "fence", x: cx, y: base + 6 });
        taken.push(plot);
        break;
      }
      if (open(small)) {
        out.push({ k: "well", x: wx, y: base });
        taken.push(small);
        break;
      }
    }
  }
  return { props: out, boxes: taken.map(([x0, y0, x1, y1]) => ({ p: [x0, y0, x1, y0, x1, y1, x0, y1] })) };
}
