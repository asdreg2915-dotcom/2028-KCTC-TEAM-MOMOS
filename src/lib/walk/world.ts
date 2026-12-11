/**
 * 그림 지도(산책): 실제 장소의 배치를 우리 그림으로 다시 짠 작은 동네.
 * 좌표 = 그림 단위(1단위 ≈ 화면 1px), 위가 북쪽. 비스듬히 내려다보는 시점이라
 * 건물은 지붕(w × d) 아래로 앞면(tall)이 보이고, 그 아래쪽 끝(baseY)으로 앞뒤를 가린다.
 */
export type Rect = { x: number; y: number; w: number; h: number };

/** 바닥 면: 칠하는 순서대로. water = 못 들어감, walk = 물 위라도 걸을 수 있음(다리 · 징검다리) */
export type Area = Rect & { fill: string; r?: number; kind?: "water" | "walk" };

/**
 * 건물 모양(실제와 닮게, 하지만 귀엽게):
 * box = 평지붕 · gable = 앞으로 뾰족한 박공 집 · hip = 낮은 모임지붕 · arch = 둥근 지붕 창고 ·
 * curve = 허리가 휜 초고층 · wave = 물결 지붕 · wall = 담장
 */
export type BldgStyle = "box" | "gable" | "hip" | "arch" | "curve" | "wave" | "wall";
export type Bldg = {
  t: "bldg";
  x: number;
  y: number;
  w: number;
  d: number;
  tall: number;
  roof: string;
  wall: string;
  style?: BldgStyle;
  /** 벽 무늬: 붉은 벽돌 · 골함석 · 유리 띠 */
  pat?: "brick" | "metal" | "glass" | "mural";
  /** 지붕 위: 옥상 물탱크(부산 주택) · 안테나 · 옥상 정원 · 첨탑 · 유리 돔 */
  top?: "tank" | "antenna" | "garden" | "crown" | "dome";
  sign?: string;
  /** 간판을 앞면 위(top) 또는 1층(base)에 */
  signAt?: "top" | "base";
  /** 1층 줄무늬 차양 색(토큰 이름) */
  awning?: string;
  /** 큰 셔터 문(창고) */
  roll?: boolean;
  win?: boolean;
};
export type Tree = { t: "tree"; x: number; y: number; kind: "round" | "pine" | "cherry" | "bamboo" | "topiary" };
export type PropKind =
  | "bench" | "lamp" | "crane" | "boat" | "flowers" | "rock" | "footbath" | "sails" | "cruise"
  | "silo" | "bollard" | "ship" | "yacht" | "pergola" | "platform" | "table" | "sculpture" | "reeds"
  | "fountain" | "gym" | "heron" | "duck" | "cat" | "fence"
  | "car" | "bus" | "busstop" | "vending" | "stall" | "lighthouse" | "pavilion" | "trash";
export type Prop = { t: "prop"; x: number; y: number; kind: PropKind };
/** 늘 캐릭터 위에 그리는 것(고가 철길 · 큰 다리): 밑으로 지나다닐 수 있음 */
export type Over = { t: "over"; x: number; y: number; w: number; kind: "rail" | "bridge" | "suspension" | "deck" | "ropeway" };
export type Obj = Bldg | Tree | Prop | Over;

export type Label = { x: number; y: number; text: string };

export type World = {
  id: string;
  w: number;
  h: number;
  base: string;
  areas: Area[];
  objs: Obj[];
  labels: Label[];
  start: { x: number; y: number };
};

/** 1m 를 그림 몇 단위로 칠지(걸은 거리 표시용) */
export const UNIT_PER_M = 40;
/** 초당 그림 단위 */
export const SPEED = { walk: 120, run: 260 } as const;
/** 발 반 폭: 벽에 이만큼 떨어져 멈춤 */
const FOOT = 14;

export const inRect = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

/** 앞뒤를 가르는 바닥선: 이 선보다 아래(남쪽)에 서 있으면 그 물건보다 앞 */
export function baseY(o: Obj): number {
  if (o.t === "bldg") return o.y + o.d + o.tall;
  return o.y;
}

/** 부딪히는 바닥 자리(없으면 null) */
export function solid(o: Obj): Rect | null {
  if (o.t === "bldg") return { x: o.x, y: o.y, w: o.w, h: o.d + o.tall };
  if (o.t === "tree") return { x: o.x - 10, y: o.y - 8, w: 20, h: 10 };
  if (o.t === "over") return null;
  switch (o.kind) {
    case "bench":
      return { x: o.x - 24, y: o.y - 10, w: 48, h: 12 };
    case "lamp":
      return { x: o.x - 5, y: o.y - 6, w: 10, h: 8 };
    case "crane":
      return { x: o.x - 40, y: o.y - 14, w: 80, h: 16 };
    case "rock":
      return { x: o.x - 18, y: o.y - 10, w: 36, h: 14 };
    case "footbath":
      return { x: o.x - 50, y: o.y - 34, w: 100, h: 36 };
    case "sails":
      return { x: o.x - 110, y: o.y - 60, w: 220, h: 62 };
    case "silo":
      return { x: o.x - 26, y: o.y - 14, w: 52, h: 16 };
    case "bollard":
    case "sculpture":
      return { x: o.x - 8, y: o.y - 6, w: 16, h: 8 };
    case "ship":
      return { x: o.x - 90, y: o.y - 30, w: 180, h: 32 };
    case "pergola":
      return { x: o.x - 40, y: o.y - 4, w: 80, h: 6 };
    case "platform":
    case "table":
      return { x: o.x - 30, y: o.y - 22, w: 60, h: 24 };
    case "fountain":
      return { x: o.x - 40, y: o.y - 30, w: 80, h: 32 };
    case "gym":
      return { x: o.x - 20, y: o.y - 8, w: 40, h: 10 };
    case "fence":
      return { x: o.x - 60, y: o.y - 4, w: 120, h: 6 };
    case "busstop":
      return { x: o.x - 34, y: o.y - 10, w: 68, h: 12 };
    case "vending":
    case "trash":
      return { x: o.x - 14, y: o.y - 8, w: 28, h: 10 };
    case "stall":
      return { x: o.x - 38, y: o.y - 12, w: 76, h: 14 };
    case "lighthouse":
      return { x: o.x - 18, y: o.y - 10, w: 36, h: 12 };
    case "pavilion":
      return { x: o.x - 70, y: o.y - 40, w: 140, h: 42 };
    default:
      return null;
  }
}

/** 이 자리에 발을 디딜 수 없나 */
export function blocked(w: World, x: number, y: number): boolean {
  if (x < FOOT || y < FOOT || x > w.w - FOOT || y > w.h - FOOT) return true;
  const onWalk = w.areas.some((a) => a.kind === "walk" && inRect(a, x, y));
  if (!onWalk && w.areas.some((a) => a.kind === "water" && inRect(a, x, y))) return true;
  return w.objs.some((o) => {
    const s = solid(o);
    return !!s && x > s.x - FOOT && x < s.x + s.w + FOOT && y > s.y - 4 && y < s.y + s.h + 4;
  });
}

/** 한 번 움직이기: 막히면 가로 · 세로 따로 미끄러져 본다(벽을 따라 걷기) */
export function step(w: World, p: { x: number; y: number }, dx: number, dy: number) {
  if (!blocked(w, p.x + dx, p.y + dy)) return { x: p.x + dx, y: p.y + dy };
  if (dx && !blocked(w, p.x + dx, p.y)) return { x: p.x + dx, y: p.y };
  if (dy && !blocked(w, p.x, p.y + dy)) return { x: p.x, y: p.y + dy };
  return p;
}

/** 앞뒤 순서(바닥선이 위쪽인 것부터) */
export const sortObjs = (objs: Obj[]) => [...objs].sort((a, b) => baseY(a) - baseY(b));

/** 정렬된 목록에서 캐릭터(발 y)보다 앞에 그릴 첫 번째 자리 */
export function frontIndex(sorted: Obj[], y: number): number {
  let i = 0;
  while (i < sorted.length && baseY(sorted[i]) <= y) i++;
  return i;
}

/** 화면 크기(vw × vh) 안에 캐릭터를 두는 카메라 왼쪽 위. 그림 밖은 보이지 않게 가장자리에서 멈춤 */
export function camera(w: World, p: { x: number; y: number }, vw: number, vh: number) {
  const fit = (c: number, view: number, size: number) => (size <= view ? (size - view) / 2 : Math.min(Math.max(c, 0), size - view));
  return { x: fit(p.x - vw / 2, vw, w.w), y: fit(p.y - vh * 0.58, vh, w.h) };
}
