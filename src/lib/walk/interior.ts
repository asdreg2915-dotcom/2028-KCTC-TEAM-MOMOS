import type { Town } from "./town";

/**
 * 모모스커피 영도 로스터리&커피바 안(우리 그림으로 다시 짠 배치). 소개 글 · 방문 후기에서 확인한 특징을 따름:
 * 물양장(부두) 옛 선박 부품 창고를 고친 곳 → 높은 천장 · 골함석 벽 · 철골 트러스, 통창 너머 부두와 배,
 * 통유리로 공간을 나눠 로스팅과 생두 보관을 그대로 보여 줌(유리 로스팅실 · 유리 생두 창고), 등받이 없는 스툴과 큰 탁자.
 * 사진은 이 환경에서 못 봐서 정확한 배치는 아님(입구 → 생두 → 로스팅 → 포장 → 바 흐름으로 정리).
 * 좌표는 그림 단위(위 = 안쪽 벽, 아래 가운데 = 입구). 가구 하나 = 부딪히는 바닥 상자 하나(정면 그림으로 세움).
 */
export type FurnKind = "wall" | "bar" | "pack" | "roastroom" | "beanroom" | "shelf" | "table" | "plant";
export type Furn = { k: FurnKind; x: number; y: number; w: number; h: number; label?: string };

export const ROOM_W = 820;
export const ROOM_H = 1120;
/** 입구 문(아래 가운데) 가로 범위 */
export const DOOR: [number, number] = [340, 480];

export const BAR: Furn = { k: "bar", x: 420, y: 250, w: 380, h: 80, label: "커피 바" };

export const ROASTERY: Furn[] = [
  { k: "wall", x: 0, y: 0, w: ROOM_W, h: 236 },
  BAR,
  { k: "roastroom", x: 30, y: 290, w: 330, h: 290, label: "로스팅실" },
  { k: "plant", x: 760, y: 400, w: 50, h: 40 },
  { k: "table", x: 440, y: 480, w: 320, h: 70 },
  { k: "pack", x: 40, y: 610, w: 260, h: 60, label: "포장" },
  { k: "table", x: 440, y: 680, w: 320, h: 70 },
  { k: "beanroom", x: 30, y: 820, w: 330, h: 150, label: "생두 창고" },
  { k: "shelf", x: 560, y: 880, w: 240, h: 50 },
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

/** 커피 바 앞(주문하기 버튼을 보일 곳): 바 상자 둘레 이만큼 */
export const BAR_ZONE = { box: [BAR.x, BAR.y, BAR.x + BAR.w, BAR.y + BAR.h] as [number, number, number, number], near: 110 };

/** 원두 진열대(이름표 · 원두 둘러보기 표시는 WalkView 의 NpcMark) 와 그 앞(가까우면 '원두 둘러보기') */
export const SHELF = ROASTERY.find((f) => f.k === "shelf")!;
export const SHELF_ZONE = { box: [SHELF.x, SHELF.y, SHELF.x + SHELF.w, SHELF.y + SHELF.h] as [number, number, number, number], near: 90 };

/** 입구 앞(나가기 버튼을 보일 곳) */
export const atDoor = (x: number, y: number) => y > ROOM_H - 170 && x > DOOR[0] - 60 && x < DOOR[1] + 60;

/**
 * 큰 탁자(매장에서 마시기): 탁자 앞 이만큼 가까우면 '자리에 앉기'. seat = 가운데 스툴 위 발 자리(캐릭터는 탁자를 보고 등을 보임),
 * cup = 매장 잔을 내려놓는 탁자 위 자리(FurnArt 탁자 스툴 = x + w·u + 34, 아랫변 + 4)
 */
export const TABLES = ROASTERY.filter((f) => f.k === "table").map((f) => {
  const sx = f.x + f.w * 0.45 + 34;
  return {
    zone: { box: [f.x, f.y, f.x + f.w, f.y + f.h] as [number, number, number, number], near: 60 },
    seat: [sx, f.y + f.h + 14] as [number, number],
    cup: [sx, f.y + 30] as [number, number],
  };
});
