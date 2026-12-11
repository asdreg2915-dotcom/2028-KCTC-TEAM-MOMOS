import type { Area, Bldg, Obj, Prop, PropKind, Tree } from "../world.ts";

/** 그림 지도 색(globals.css 그림 전용 토큰) */
export const C = {
  lawn: "var(--lawn)",
  lawnDeep: "var(--lawn-deep)",
  sea: "var(--sea)",
  seaDeep: "var(--sea-deep)",
  stream: "var(--sky)",
  road: "var(--asphalt)",
  pave: "var(--pave)",
  ground: "var(--ground)",
  sand: "var(--sand)",
  line: "var(--porcelain)",
  stone: "var(--stone)",
  rattan: "var(--rattan)",
} as const;

/** 바닥 면 */
export const A = (x: number, y: number, w: number, h: number, fill: string, kind?: Area["kind"], r?: number): Area => ({ x, y, w, h, fill, kind, r });
/** 물(못 들어감) */
export const W = (x: number, y: number, w: number, h: number, fill: string = C.sea, r?: number) => A(x, y, w, h, fill, "water", r);
/** 물 위 걷는 길 */
export const Walk = (x: number, y: number, w: number, h: number, fill: string = C.pave, r?: number) => A(x, y, w, h, fill, "walk", r);

/** 건물: 지붕(w × d) + 앞면 높이 */
export const B = (x: number, y: number, w: number, d: number, tall: number, roof: string, wall: string, more: Partial<Bldg> = {}): Bldg => ({
  t: "bldg", x, y, w, d, tall, roof: `var(--${roof})`, wall: `var(--${wall})`, win: true, ...more,
});
export const T = (x: number, y: number, kind: Tree["kind"] = "round"): Tree => ({ t: "tree", x, y, kind });
export const P = (x: number, y: number, kind: PropKind): Prop => ({ t: "prop", x, y, kind });

/** 가로 도로(가운데 점선 포함) */
export function roadX(y: number, x0: number, x1: number, h = 80): Area[] {
  const out = [A(x0, y, x1 - x0, h, C.road)];
  for (let x = x0 + 20; x + 40 < x1; x += 90) out.push(A(x, y + h / 2 - 3, 48, 6, C.line));
  return out;
}
/** 세로 도로 */
export function roadY(x: number, y0: number, y1: number, w = 70): Area[] {
  const out = [A(x, y0, w, y1 - y0, C.road)];
  for (let y = y0 + 20; y + 40 < y1; y += 90) out.push(A(x + w / 2 - 3, y, 6, 48, C.line));
  return out;
}

/** 일정 간격으로 늘어놓기 */
export const row = <O extends Obj | Area>(n: number, f: (i: number) => O): O[] => Array.from({ length: n }, (_, i) => f(i));

/** 계단 골목: 세로 길에 가로 디딤 줄 */
export function stairs(x: number, y0: number, y1: number, w: number): Area[] {
  const out = [A(x, y0, w, y1 - y0, C.pave)];
  for (let y = y0 + 8; y < y1; y += 16) out.push(A(x, y, w, 3, C.stone));
  return out;
}

/** 담장 한 줄(가로 · 세로) */
export const wallX = (x: number, y: number, w: number) => B(x, y, w, 10, 24, "clay", "ivory", { style: "wall", win: false });
export const wallY = (x: number, y: number, h: number) => B(x, y, 12, h - 24, 24, "clay", "ivory", { style: "wall", win: false });

/** 가로 도로 위 횡단보도(세로 줄무늬) */
export function crossing(x: number, y: number, h = 80): Area[] {
  return row(6, (i) => A(x + i * 16, y + 6, 10, h - 12, C.line));
}
/** 세로 도로 위 횡단보도(가로 줄무늬) */
export function crossingY(x: number, y: number, w = 70): Area[] {
  return row(6, (i) => A(x + 6, y + i * 16, w - 12, 10, C.line));
}
