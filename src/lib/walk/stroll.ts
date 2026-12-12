/**
 * 2D 산책 코스(사용자 요청: 위에서 본 도시 전체가 아니라 걸으며 차례로 마주치는 장면 — '모모스 앞 → 물가가 보임 → 물을 따라 더').
 * 지금은 영도점 한 구간만. 3D · 다른 장소는 그대로(2D 화면에서만 이 설정으로 바꿔 그림).
 * - route: 시작 → 물가 → 벤치 길잡이(카메라가 멈춰 있을 때 다음 풍경 쪽을 조금 보여 줌, 땅에 걷는 길로도 그림)
 * - bench: 잠깐 앉는 벤치 = 연출용 소품(실재 명소가 아님, 이름을 붙이지 않음). look = 앉으면 바라보는 곳
 * - names: 이 코스에서 이름을 보일 실제 장소(지도 자료의 이름 · 그 위 자리)
 */
import { bbox, blockedAt, segDist, type Town } from "./town.ts";

export type Stroll = {
  route: [number, number][];
  bench: { x: number; y: number; look: [number, number] };
  names: { t: string; x: number; y: number }[];
  /** 시작 자리에서 카메라가 기울여 볼 곳(매장 앞과 다음 갈 쪽이 같이 보이게) */
  peek0?: [number, number];
};

/**
 * 영도: 모모스(봉래동 물양장 앞 창고) 왼쪽 골목 → 북쪽 물양장 → 해안을 따라 남서쪽 → 부산대교가 바다를 건너 닿는 쪽이 보이는 물가 벤치.
 * 좌표는 public/walk/yeongdo.json 의 실제 해안선 꼭짓점((1172,2018) · (806,2219))과 부산대교 선(땅 끝 (448,2482))에서 잡음.
 * 벤치는 해안이 남서쪽으로 꺾인 뒤 부산대교가 땅에 닿는 곳이 왼쪽에 보이는 자리
 */
export const STROLLS: Record<string, Stroll> = {
  yeongdo: {
    route: [
      [2112, 1900],
      [2112, 1708],
      [1180, 2064],
      [904, 2214],
      [728, 2336],
    ],
    bench: { x: 728, y: 2336, look: [440, 2300] },
    names: [{ t: "부산대교", x: 372, y: 2316 }],
    peek0: [2230, 1760],
  },
};

/** 자리로 정하는 0~1 값(새로고침에도 같음) */
const hash = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** 물 테두리 중 땅과 닿는 변(지도 가장자리 · 물끼리 맞닿은 변 제외) */
export function shoreSegs(t: Town): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  const edge = (v: number, max: number) => v <= 2 || v >= max - 2;
  for (const a of t.areas) {
    if (a.k !== "water") continue;
    for (let i = 0; i < a.p.length; i += 2) {
      const j = (i + 2) % a.p.length;
      const s: [number, number, number, number] = [a.p[i], a.p[i + 1], a.p[j], a.p[j + 1]];
      if ((edge(s[0], t.w) && edge(s[2], t.w) && s[0] === s[2]) || (edge(s[1], t.h) && edge(s[3], t.h) && s[1] === s[3])) continue;
      if ((edge(s[0], t.w) || edge(s[1], t.h)) && (edge(s[2], t.w) || edge(s[3], t.h))) continue;
      out.push(s);
    }
  }
  return out;
}

const towns = new WeakMap<Town, Town>();

/**
 * 2D 산책용으로 덜어 낸 동네(사용자 요청: 같은 건물을 일정 간격으로 반복하지 말고 필요한 곳에만 묶고 나머지는 비움):
 * 물가 90단위 안 건물 · 나무 · 소품은 빼서 물가 산책로를 열고, 모모스 둘레(70m)는 작은 거리로 남기고,
 * 나머지는 두 구획씩 묶은 덩어리 중 일부만 남김. 이름 있는 대표 장소(lm)는 늘 남김.
 */
export function strollTown(t: Town): Town {
  const done = towns.get(t);
  if (done) return done;
  const segs = shoreSegs(t);
  const nearShore = (x: number, y: number, d: number) => segs.some((q) => segDist(x, y, ...q) < d);
  const momos = t.bldgs.find((b) => b.k === "momos");
  const [mx, my] = momos ? [(bbox(momos.p)[0] + bbox(momos.p)[2]) / 2, bbox(momos.p)[3]] : t.start;
  const S = 32 * t.upm;
  const route = STROLLS[t.id]?.route ?? [];
  const onRoute = (x: number, y: number, d: number) => route.some((p, i) => i > 0 && segDist(x, y, ...route[i - 1], ...p) < d);
  const bldgs = t.bldgs.filter((b) => {
    if (b.k === "momos") return true;
    const [x0, y0, x1, y1] = bbox(b.p);
    if ([[x0, y1], [x1, y1], [x0, y0], [x1, y0], [(x0 + x1) / 2, y0]].some(([x, y]) => nearShore(x, y, 90))) return false;
    if (Math.hypot((x0 + x1) / 2 - mx, y1 - my) < 70 * t.upm) return true;
    if (b.lm) return true;
    return hash(Math.floor(x0 / (2 * S)), Math.floor(y1 / (2 * S))) < 0.4;
  });
  const trees: number[] = [];
  for (let i = 0; i < t.trees.length; i += 2) {
    const [x, y] = [t.trees[i], t.trees[i + 1]];
    if (!nearShore(x, y, 70) && !onRoute(x, y, 26)) trees.push(x, y);
  }
  const props = t.props.filter((p) => p.k === "boat" || p.k === "ship" || (!nearShore(p.x, p.y, 70) && !onRoute(p.x, p.y, 40)));
  const out = { ...t, bldgs, trees, props };
  towns.set(t, out);
  return out;
}

/** 길찾기 칸(단위) */
const STEP = 24;
const blockGrids = new WeakMap<Town, Int8Array>();

/**
 * 탭한 곳까지 걸어갈 길(A*, 8방향 칸 → 눈에 보이는 곳끼리 곧게 이음). 갈 수 없는 곳을 누르면 가장 가까운 갈 수 있는 칸까지.
 * 길이 없으면 빈 목록
 */
export function findPath(t: Town, from: { x: number; y: number }, to: { x: number; y: number }): [number, number][] {
  const cols = Math.ceil(t.w / STEP);
  const rows = Math.ceil(t.h / STEP);
  let g = blockGrids.get(t);
  if (!g) blockGrids.set(t, (g = new Int8Array(cols * rows).fill(-1)));
  const grid = g;
  const free = (c: number) => {
    if (grid[c] < 0) grid[c] = blockedAt(t, (c % cols) * STEP + STEP / 2, Math.floor(c / cols) * STEP + STEP / 2) ? 1 : 0;
    return grid[c] === 0;
  };
  const cellOf = (x: number, y: number) => Math.max(0, Math.min(rows - 1, Math.floor(y / STEP))) * cols + Math.max(0, Math.min(cols - 1, Math.floor(x / STEP)));
  const start = cellOf(from.x, from.y);
  let goal = cellOf(to.x, to.y);
  if (!free(goal)) {
    // 가장 가까운 갈 수 있는 칸(둘레 8칸 안)
    let best = -1;
    let bd = Infinity;
    const gx = goal % cols;
    const gy = Math.floor(goal / cols);
    for (let dy = -8; dy <= 8; dy++)
      for (let dx = -8; dx <= 8; dx++) {
        const x = gx + dx;
        const y = gy + dy;
        if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
        const d = dx * dx + dy * dy;
        if (d < bd && free(y * cols + x)) [bd, best] = [d, y * cols + x];
      }
    if (best < 0) return [];
    goal = best;
  }
  const gx = goal % cols;
  const gy = Math.floor(goal / cols);
  const h = (c: number) => Math.hypot((c % cols) - gx, Math.floor(c / cols) - gy);
  const cost = new Map<number, number>([[start, 0]]);
  const prev = new Map<number, number>();
  const open: [number, number][] = [[h(start), start]];
  let found = start === goal;
  for (let n = 0; open.length && n < 60000 && !found; n++) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
    const [, c] = open[bi];
    open[bi] = open[open.length - 1];
    open.pop();
    const cx = c % cols;
    const cy = Math.floor(c / cols);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
        const nc = y * cols + x;
        if (!free(nc) || (dx && dy && (!free(cy * cols + x) || !free(y * cols + cx)))) continue;
        const nd = (cost.get(c) ?? 0) + (dx && dy ? 1.414 : 1);
        if (nd >= (cost.get(nc) ?? Infinity)) continue;
        cost.set(nc, nd);
        prev.set(nc, c);
        if (nc === goal) found = true;
        open.push([nd + h(nc), nc]);
      }
  }
  if (!found) return [];
  const cells: [number, number][] = [];
  for (let c: number | undefined = goal; c !== undefined && c !== start; c = prev.get(c)) cells.unshift([(c % cols) * STEP + STEP / 2, Math.floor(c / cols) * STEP + STEP / 2]);
  if (free(cellOf(to.x, to.y))) cells[cells.length - 1] = [to.x, to.y];
  // 곧게 펴기: 막힘 없이 보이는 가장 먼 점으로 건너뜀
  const clear = (a: [number, number], b: [number, number]) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8);
    for (let k = 1; k < n; k++) if (blockedAt(t, a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n)) return false;
    return true;
  };
  const out: [number, number][] = [];
  let at: [number, number] = [from.x, from.y];
  let i = 0;
  while (i < cells.length) {
    let j = cells.length - 1;
    while (j > i && !clear(at, cells[j])) j--;
    out.push(cells[j]);
    at = cells[j];
    i = j + 1;
  }
  return out;
}
