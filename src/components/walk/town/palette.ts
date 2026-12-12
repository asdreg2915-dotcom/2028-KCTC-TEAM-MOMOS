import type { TownBldg } from "@/lib/walk/town";

/** 건물 종류마다 고르는 색(그림 토큰). 같은 건물은 늘 같은 색이 되게 좌표로 고름 */
const ROOF: Record<TownBldg["k"], string[]> = {
  house: ["clay", "rose", "teal", "navy", "sage", "plum"],
  apt: ["stone", "metal-hi", "ivory-deep"],
  shop: ["metal-hi", "stone", "rattan"],
  shed: ["sky-deep", "teal", "metal"],
  temple: ["navy", "charcoal"],
  box: ["stone", "ivory-deep", "metal-hi", "sand"],
  roof: ["sky-deep", "clay"],
  momos: ["espresso"],
};
const WALL: Record<TownBldg["k"], string[]> = {
  house: ["ivory", "porcelain", "butter", "stone"],
  apt: ["porcelain", "ivory", "sky", "stone"],
  shop: ["butter", "rose", "sky", "ivory", "mint-glass"],
  shed: ["metal-hi", "sky"],
  temple: ["ivory"],
  box: ["ivory", "porcelain", "sand", "stone"],
  roof: ["metal-hi"],
  momos: ["ivory"],
};
const pick = (list: string[], b: TownBldg) => list[Math.abs((b.p[0] * 7 + b.p[1] * 13) | 0) % list.length];
/** 지붕 · 벽 색 토큰 이름(2D 는 var(--이름), 3D 는 CSS 에서 값을 읽어 씀) */
export const pickRoof = (b: TownBldg) => pick(ROOF[b.k], b);
export const pickWall = (b: TownBldg) => pick(WALL[b.k], b);
