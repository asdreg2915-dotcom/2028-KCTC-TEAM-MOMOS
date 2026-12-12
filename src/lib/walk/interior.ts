import type { Town } from "./town";

/**
 * 모모스커피 영도 로스터리&커피바 안(우리 그림으로 다시 짠 배치). 옛 항만 창고를 고친 곳이고,
 * 입구에서부터 생두 창고 → 로스팅 → 포장 → 커피 바로 과정이 이어지게 열려 있다는 소개를 따름.
 * 좌표는 그림 단위(위 = 안쪽 벽, 아래 가운데 = 입구). 가구 하나 = 부딪히는 바닥 상자 하나(정면 그림으로 세움).
 */
export type FurnKind = "wall" | "bar" | "pack" | "roaster" | "glass" | "sacks" | "shelf" | "table" | "plant";
export type Furn = { k: FurnKind; x: number; y: number; w: number; h: number; label?: string };

export const ROOM_W = 820;
export const ROOM_H = 1120;
/** 입구 문(아래 가운데) 가로 범위 */
export const DOOR: [number, number] = [340, 480];

export const ROASTERY: Furn[] = [
  { k: "wall", x: 0, y: 0, w: ROOM_W, h: 236 },
  { k: "pack", x: 40, y: 290, w: 250, h: 70, label: "포장" },
  { k: "bar", x: 380, y: 250, w: 420, h: 80, label: "커피 바" },
  { k: "plant", x: 760, y: 400, w: 50, h: 40 },
  { k: "glass", x: 320, y: 430, w: 10, h: 220 },
  { k: "roaster", x: 40, y: 500, w: 260, h: 140, label: "로스팅" },
  { k: "table", x: 420, y: 480, w: 330, h: 70 },
  { k: "table", x: 420, y: 680, w: 330, h: 70 },
  { k: "sacks", x: 30, y: 800, w: 290, h: 90, label: "생두 창고" },
  { k: "shelf", x: 560, y: 880, w: 240, h: 50, label: "원두" },
  { k: "plant", x: 560, y: 1010, w: 50, h: 40 },
  { k: "wall", x: 0, y: ROOM_H - 24, w: DOOR[0], h: 24 },
  { k: "wall", x: DOOR[1], y: ROOM_H - 24, w: ROOM_W - DOOR[1], h: 24 },
];

const rect = (f: Furn) => [f.x, f.y, f.x + f.w, f.y, f.x + f.w, f.y + f.h, f.x, f.y + f.h];

/** 안을 걷는 지도(부딪힘은 동네와 같은 townStep). bldgs[i] = ROASTERY[i] 의 바닥 상자 */
export const ROASTERY_TOWN: Town = {
  id: "yeongdo-inside",
  w: ROOM_W,
  h: ROOM_H,
  upm: 18,
  start: [(DOOR[0] + DOOR[1]) / 2, ROOM_H - 110],
  areas: [],
  roads: [],
  bldgs: ROASTERY.map((f) => ({ p: rect(f), lv: 1, k: "box" })),
  trees: [],
  props: [],
  labels: [],
  src: "",
};

/** 입구 앞(나가기 버튼을 보일 곳) */
export const atDoor = (x: number, y: number) => y > ROOM_H - 170 && x > DOOR[0] - 60 && x < DOOR[1] + 60;
