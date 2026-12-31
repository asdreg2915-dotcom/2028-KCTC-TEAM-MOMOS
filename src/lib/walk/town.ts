/**
 * 실물 지도 산책(2D · 3D 공용): OpenStreetMap 의 건물 · 길 · 물 · 공원을 우리 그림 좌표로 바꾼 동네.
 * 데이터 = public/walk/<장소>.json (scripts/osm-build.mjs 가 만듦, © OpenStreetMap contributors).
 * 좌표 = 위가 북쪽, 1m = upm 단위. 도형은 [x0, y0, x1, y1, …] 납작한 배열.
 */
export type TownArea = { k: "lawn" | "forest" | "sand" | "water" | "pave" | "land" | "deck"; p: number[]; sea?: 1; pier?: 1 };
/** s = 돌바닥 골목(없으면 흙길) · a = 바둑판에 맞춰 만들어 넣은 뒷골목(실물 길 없음) — 옅게만 그림 */
export type TownRoad = { k: "major" | "road" | "foot" | "rail" | "river"; w: number; p: number[]; b?: 1; l?: number; a?: 1; s?: 1 };
/** n = 건물 이름(브이월드), s = 간판(실제 가게 이름, Overture places) */
/** u = 그림 키 배율(없으면 1) · v = 모양 번호 0~3(지도 만들 때 정함: 높이 · 지붕 · 가게 앞모양이 달라 같은 건물이 반복돼 보이지 않게) */
export type TownBldg = { p: number[]; lv: number; k: BldgKind; n?: string; s?: string; v?: number; lm?: number; id?: string; u?: number };
/** 건물 종류: 단독주택 · 빌라(다세대) · 아파트 · 고층(업무 · 숙박) · 상가(근린생활) · 공장 · 창고 · 교회 · 절 · 학교 등 공공 · 지붕만 · 기타 · 모모스 */
export type BldgKind = "momos" | "house" | "villa" | "apt" | "tower" | "shop" | "factory" | "shed" | "church" | "temple" | "civic" | "roof" | "box";
export type TownProp = { k: "bench" | "vending" | "trash" | "busstop" | "lamp" | "boat" | "ship" | "bollard" | "table" | "crate" | "pot" | "garden" | "fence" | "well"; x: number; y: number };
export type Town = {
  id: string;
  w: number;
  h: number;
  upm: number;
  start: [number, number];
  areas: TownArea[];
  roads: TownRoad[];
  bldgs: TownBldg[];
  trees: number[];
  props: TownProp[];
  labels: { x: number; y: number; t: string }[];
  /** 대표 장소 이름표(실제 장소 자료, r 1 = 늘 · 2 = 확대했을 때만) */
  /** 대표 장소 이름(r 1 = 기본에도, 2 = 확대할 때만), st = 실제 철도 위 역 */
  marks?: { t: string; x: number; y: number; r: number; st?: 1 }[];
  /** 구역 이름 띠 위 동네 이름(2D, 예: 영도 · 온천장) */
  region?: string;
  /** flat = 랜드마크만 둔 납작한 2D 지도(영도 2D, scripts/yeongdo-2d.mjs): 핀치 확대 · 화면 크기 고정 캐릭터 · 이름표 */
  style?: "flat";
  /** 땅속 지하철 노선(역과 역 사이 얇은 점선만, [x0, y0, x1, y1, …]) */
  metro?: number[];
  /** 작은 장식(MMORPG 풍 영도 2D): [x, y, 종류, …] 0 꽃 · 1 덤불 · 2 바위 · 3 풀숲 · 4 버섯 — 부딪히지 않음 */
  deco?: number[];
  /** 산책 코스(걷는 길 · 물가 벤치 · 시작 시선) — lib/walk/stroll.ts */
  stroll?: { route: [number, number][]; bench: { x: number; y: number; look: [number, number] }; names: { t: string; x: number; y: number }[]; peek0?: [number, number] };
  /** 횡단보도 자리(큰길 위 [x, y]) */
  zebra?: [number, number][];
  src: string;
};

/** 발 반 폭(단위) */
const FOOT = 10;
/** 지나갈 수 없는 소품의 반 폭 · 깊이(발 줄에서 위로) */
const SOLID: Partial<Record<TownProp["k"], [number, number]>> = { fence: [62, 10], well: [30, 22] };
/** 격자 한 칸(단위): 부딪힘 검사를 근처 것만 */
const CELL = 160;

export function inPoly(p: number[], x: number, y: number): boolean {
  let c = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i];
    const yi = p[i + 1];
    const xj = p[j];
    const yj = p[j + 1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

export function bbox(p: number[]): [number, number, number, number] {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (let i = 0; i < p.length; i += 2) {
    x0 = Math.min(x0, p[i]);
    y0 = Math.min(y0, p[i + 1]);
    x1 = Math.max(x1, p[i]);
    y1 = Math.max(y1, p[i + 1]);
  }
  return [x0, y0, x1, y1];
}

type Grid = { cols: number; bldg: number[][]; water: number[][]; land: number[][]; road: number[][]; tree: number[][]; prop: number[][] };
const grids = new WeakMap<Town, Grid>();

/** 근처 것만 보도록 칸마다 건물 · 물 · 길 번호를 모아 둠(처음 한 번) */
function grid(t: Town): Grid {
  const hit = grids.get(t);
  if (hit) return hit;
  const cols = Math.ceil(t.w / CELL);
  const n = cols * Math.ceil(t.h / CELL);
  const g: Grid = { cols, bldg: [], water: [], land: [], road: [], tree: [], prop: [] };
  for (const k of ["bldg", "water", "land", "road", "tree", "prop"] as const) g[k] = Array.from({ length: n }, () => []);
  const put = (list: number[][], i: number, [x0, y0, x1, y1]: number[]) => {
    for (let cy = Math.max(0, Math.floor(y0 / CELL)); cy <= Math.min(Math.ceil(t.h / CELL) - 1, Math.floor(y1 / CELL)); cy++)
      for (let cx = Math.max(0, Math.floor(x0 / CELL)); cx <= Math.min(cols - 1, Math.floor(x1 / CELL)); cx++) list[cy * cols + cx].push(i);
  };
  t.bldgs.forEach((b, i) => put(g.bldg, i, bbox(b.p)));
  t.areas.forEach((a, i) => (a.k === "water" ? put(g.water, i, bbox(a.p)) : a.k === "land" ? put(g.land, i, bbox(a.p)) : null));
  t.roads.forEach((r, i) => {
    if (r.k === "river") return put(g.water, -1 - i, padded(bbox(r.p), r.w / 2));
    put(g.road, i, padded(bbox(r.p), r.w / 2));
  });
  for (let i = 0; i < t.trees.length; i += 2) put(g.tree, i, [t.trees[i] - 12, t.trees[i + 1] - 8, t.trees[i] + 12, t.trees[i + 1] + 4]);
  t.props.forEach((q, i) => {
    const s = SOLID[q.k];
    if (s) put(g.prop, i, [q.x - s[0], q.y - s[1], q.x + s[0], q.y + 2]);
  });
  grids.set(t, g);
  return g;
}
const padded = ([x0, y0, x1, y1]: number[], d: number) => [x0 - d, y0 - d, x1 + d, y1 + d];

function onRoad(t: Town, g: Grid, c: number, x: number, y: number, kinds?: TownRoad["k"][]) {
  return g.road[c].some((i) => {
    const r = t.roads[i];
    if (r.k === "river" || (kinds && !kinds.includes(r.k))) return false;
    for (let j = 0; j + 3 < r.p.length; j += 2) if (segDist(x, y, r.p[j], r.p[j + 1], r.p[j + 2], r.p[j + 3]) < r.w / 2) return true;
    return false;
  });
}

/** 물 위인가(바다 · 강, 섬은 빼고) */
export function wet(t: Town, x: number, y: number): boolean {
  const g = grid(t);
  const c = Math.floor(y / CELL) * g.cols + Math.floor(x / CELL);
  if (!g.water[c]) return false;
  const inWater = g.water[c].some((i) => {
    if (i >= 0) return inPoly(t.areas[i].p, x, y);
    const r = t.roads[-1 - i];
    for (let j = 0; j + 3 < r.p.length; j += 2) if (segDist(x, y, r.p[j], r.p[j + 1], r.p[j + 2], r.p[j + 3]) < r.w / 2) return true;
    return false;
  });
  return inWater && !g.land[c].some((i) => inPoly(t.areas[i].p, x, y));
}

/** 이 자리에 발을 디딜 수 없나: 그림 밖 · 건물 · 나무 둥치 · 물(다리 · 길 · 부두 위는 걸음) */
export function blockedAt(t: Town, x: number, y: number): boolean {
  if (x < FOOT || y < FOOT || x > t.w - FOOT || y > t.h - FOOT) return true;
  const g = grid(t);
  const c = Math.floor(y / CELL) * g.cols + Math.floor(x / CELL);
  if (g.bldg[c].some((i) => inPoly(t.bldgs[i].p, x, y))) return true;
  if (g.tree[c].some((i) => Math.abs(t.trees[i] - x) < 10 && y > t.trees[i + 1] - 6 && y < t.trees[i + 1] + 4)) return true;
  const inProp = g.prop[c].some((i) => {
    const q = t.props[i];
    const [w, d] = SOLID[q.k] ?? [0, 0];
    return Math.abs(q.x - x) < w && y > q.y - d && y < q.y + 2;
  });
  if (inProp) return true;
  return wet(t, x, y) && !onRoad(t, g, c, x, y, ["major", "road", "foot"]);
}

/** 한 번 움직이기: 막히면 가로 · 세로 따로 미끄러짐 */
export function townStep(t: Town, p: { x: number; y: number }, dx: number, dy: number) {
  if (!blockedAt(t, p.x + dx, p.y + dy)) return { x: p.x + dx, y: p.y + dy };
  if (dx && !blockedAt(t, p.x + dx, p.y)) return { x: p.x + dx, y: p.y };
  if (dy && !blockedAt(t, p.x, p.y + dy)) return { x: p.x, y: p.y + dy };
  return p;
}

/** 건물 발자국 안인가(카메라가 벽을 뚫지 않게) */
export function inBldg(t: Town, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x > t.w || y > t.h) return false;
  const g = grid(t);
  return g.bldg[Math.floor(y / CELL) * g.cols + Math.floor(x / CELL)].some((i) => inPoly(t.bldgs[i].p, x, y));
}

/** 2D 에서 이 자리가 남쪽 건물(세운 앞면 · 지붕)에 가려지나 */
function hidden(t: Town, x: number, y: number): boolean {
  return t.bldgs.some((b) => {
    const [x0, y0, x1, y1] = bbox(b.p);
    return x > x0 - 30 && x < x1 + 30 && y < y1 && y > y0 - bldgTall(b, t.upm) - 60;
  });
}

/** 시작 자리: 가운데(가게 자리)에서 가장 가까운, 걸을 수 있고 건물에 가리지 않는 곳 */
export function startOf(t: Town): { x: number; y: number } {
  const [sx, sy] = t.start;
  let open: { x: number; y: number } | null = null;
  for (let r = 0; r < Math.max(t.w, t.h); r += 8)
    for (let a = 0; a < 16; a++) {
      const x = sx + Math.cos((a / 16) * Math.PI * 2) * r;
      const y = sy + Math.sin((a / 16) * Math.PI * 2) * r;
      if (!blockedAt(t, x, y)) {
        open ??= { x, y };
        if (!hidden(t, x, y)) return { x, y };
        if (r > 600) return open;
      }
      if (r === 0) break;
    }
  return open ?? { x: sx, y: sy };
}

/** 3D 처음 볼 방향: 앞이 가장 트인 쪽(0 = 북, 시계 방향 라디안) */
export function openYaw(t: Town, p: { x: number; y: number }): number {
  let best = 0;
  let far = -1;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    let d = 0;
    while (d < 60 * t.upm && !inBldg(t, p.x + Math.sin(a) * d, p.y - Math.cos(a) * d)) d += t.upm;
    if (d > far) [far, best] = [d, a];
  }
  return best;
}

/** 건물 앞면 높이(단위): 층수를 줄여 귀엽게(1층 ≈ 29, 15층 ≈ 145, 40층 이상 ≈ 290) */
/** 그림 높이(단위): 캐릭터(약 80단위)에 맞춘 하찮은 높이 — 1층 ≈ 캐릭터 키, 25층 넘어도 캐릭터 둘 반 정도에서 멈춤 */
export const bldgTall = (b: TownBldg, upm: number) => ((30 + 11 * Math.min(b.lv, 25) ** 0.6) * upm) / 6;
/** 3D 높이(m): 동물의 숲처럼 낮고 통통하게 — 캐릭터(약 2m)의 2~5배 */
export const bldgTall3d = (b: TownBldg) => 3.4 + 1.3 * Math.sqrt(Math.min(b.lv, 25));

/** 앞뒤를 가르는 바닥선 = 건물 발자국의 가장 남쪽 */
export const townBase = (b: TownBldg) => bbox(b.p)[3];

export async function loadTown(id: string): Promise<Town> {
  const r = await fetch(`/walk/${id}.json`);
  if (!r.ok) throw new Error(`지도 ${id} 를 못 불러옴 ${r.status}`);
  return r.json();
}
