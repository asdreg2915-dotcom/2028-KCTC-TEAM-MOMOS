import type { World } from "../world.ts";
import { A, B, C, P, T, W, roadX, roadY, row } from "./kit.ts";

const ROOFS = ["teal", "cherry", "navy", "clay", "forest"];
const WALLS = ["lemon", "rose", "porcelain", "sky", "mint-glass", "butter"];
/** 영도 언덕의 알록달록한 작은 집들 */
const houses = (y: number, n: number, x0: number, gap: number, tall: number) =>
  row(n, (i) => B(x0 + i * gap, y, gap - 40, 60, tall, ROOFS[(i + y) % ROOFS.length], WALLS[(i * 2 + y) % WALLS.length]));

/** 모모스커피 영도점 근처: 북쪽은 부산항 바다와 수리조선소 크레인, 바닷가 창고 로스터리, 봉래나루로, 남쪽은 언덕 마을 */
export const YEONGDO: World = {
  id: "yeongdo",
  w: 1200,
  h: 1400,
  base: C.ground,
  areas: [
    W(0, 0, 1200, 430),
    W(0, 0, 1200, 190, C.seaDeep),
    A(0, 430, 1200, 60, C.pave),
    A(500, 640, 420, 60, C.pave),
    ...roadX(700, 0, 1200),
    A(0, 780, 1200, 30, C.pave),
    ...roadY(560, 810, 1400, 60),
  ],
  objs: [
    P(140, 480, "crane"),
    P(330, 480, "crane"),
    P(220, 330, "boat"),
    P(560, 260, "boat"),
    P(940, 340, "boat"),
    P(1010, 120, "cruise"),
    B(540, 500, 340, 70, 70, "charcoal", "ivory", { sign: "MOMOS COFFEE" }),
    B(60, 560, 360, 60, 60, "metal", "stone", { sign: "수리조선소" }),
    B(960, 540, 190, 60, 50, "navy", "porcelain"),
    ...row(7, (i) => P(40 + i * 180, 482, "lamp")),
    P(700, 690, "bench"),
    P(500, 690, "flowers"),
    P(900, 690, "flowers"),
    ...houses(830, 5, 20, 110, 56),
    ...houses(830, 5, 640, 110, 56),
    ...houses(1020, 5, 20, 110, 50),
    ...houses(1020, 5, 640, 110, 50),
    ...houses(1210, 5, 20, 110, 50),
    ...houses(1210, 5, 640, 110, 50),
    T(1160, 660),
    T(470, 1000, "pine"),
  ],
  labels: [
    { x: 600, y: 110, text: "부산항 바다" },
    { x: 220, y: 760, text: "봉래나루로" },
    { x: 1010, y: 860, text: "영도 언덕 마을" },
  ],
  start: { x: 620, y: 690 },
};

const TOWERS = ["sky", "porcelain", "mint-glass", "stone"];
/** 마린시티: 고층 건물 숲 → 모모스커피 → 도로 → 공원 → 방파제 산책로 → 해운대 바다와 광안대교 */
export const MARINE: World = {
  id: "marine",
  w: 1300,
  h: 1500,
  base: C.ground,
  areas: [
    A(470, 760, 380, 60, C.pave),
    ...roadX(820, 0, 1300),
    A(0, 900, 1300, 70, C.lawn),
    A(0, 970, 1300, 120, C.pave),
    A(0, 1090, 1300, 14, C.stone),
    W(0, 1104, 1300, 396),
    W(0, 1300, 1300, 200, C.seaDeep),
    ...roadY(380, 0, 820, 60),
  ],
  objs: [
    ...row(2, (i) => B(40 + i * 170, 80, 150, 80, 360, i ? "teal" : "navy", TOWERS[i])),
    ...row(4, (i) => B(470 + i * 205, 60, 180, 80, 400 - (i % 2) * 70, ["charcoal", "navy", "teal", "indigo"][i], TOWERS[(i + 2) % 4])),
    B(480, 610, 300, 60, 90, "espresso", "ivory", { sign: "MOMOS COFFEE" }),
    B(40, 600, 300, 70, 110, "charcoal", "stone"),
    B(900, 600, 360, 70, 110, "navy", "porcelain"),
    ...row(12, (i) => T(50 + i * 110, 950, i % 3 ? "round" : "pine")),
    ...row(7, (i) => P(60 + i * 200, 1084, "lamp")),
    P(300, 1060, "bench"),
    P(700, 1060, "bench"),
    P(1100, 1060, "bench"),
    P(820, 790, "flowers"),
    P(460, 790, "flowers"),
    P(200, 1220, "boat"),
    { t: "over", x: 0, y: 1360, w: 1300, kind: "bridge" },
  ],
  labels: [
    { x: 650, y: 1180, text: "해운대 바다" },
    { x: 1080, y: 1450, text: "광안대교" },
    { x: 650, y: 1040, text: "방파제 산책로" },
  ],
  start: { x: 630, y: 806 },
};

/** 북항 친수공원: 부산항대교가 지나는 바다 → 물결 데크 → 넓은 잔디 공원과 오페라하우스 → 도로 → 국제여객터미널 */
export const BUKHANG: World = {
  id: "bukhang",
  w: 1300,
  h: 1500,
  base: C.ground,
  areas: [
    W(0, 0, 1300, 530),
    W(0, 0, 1300, 240, C.seaDeep),
    A(0, 530, 1300, 100, C.pave),
    A(0, 630, 1300, 520, C.lawn),
    A(150, 720, 460, 340, C.lawnDeep, undefined, 60),
    A(620, 630, 60, 520, C.pave),
    A(0, 860, 1300, 50, C.pave),
    ...roadX(1150, 0, 1300),
    A(0, 1230, 1300, 270, C.pave),
  ],
  objs: [
    { t: "over", x: 0, y: 170, w: 1300, kind: "bridge" },
    P(330, 410, "cruise"),
    P(900, 330, "boat"),
    P(980, 720, "sails"),
    ...row(7, (i) => P(40 + i * 200, 620, "lamp")),
    ...row(5, (i) => T(170 + i * 100, 700, "round")),
    ...row(5, (i) => T(170 + i * 100, 1090, i % 2 ? "cherry" : "round")),
    ...row(4, (i) => T(780 + i * 130, 1100, "pine")),
    P(380, 850, "bench"),
    P(480, 850, "bench"),
    P(880, 850, "flowers"),
    P(260, 900, "flowers"),
    B(160, 1270, 520, 60, 110, "teal", "sky", { sign: "국제여객터미널" }),
    B(820, 1300, 360, 60, 90, "charcoal", "porcelain"),
  ],
  labels: [
    { x: 650, y: 90, text: "부산항대교" },
    { x: 650, y: 470, text: "북항 바다" },
    { x: 980, y: 800, text: "오페라하우스" },
  ],
  start: { x: 650, y: 900 },
};
