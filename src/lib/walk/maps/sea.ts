import type { World } from "../world.ts";
import { A, B, C, P, T, W, Walk, roadX, row, stairs } from "./kit.ts";

const ROOFS = ["teal", "cherry", "navy", "clay", "forest", "sky-deep"];
const WALLS = ["lemon", "rose", "porcelain", "sky", "mint-glass", "butter"];
/** 영도 언덕 마을: 알록달록 작은 집, 옥상마다 물탱크 */
const houses = (y: number, x0: number, n: number) =>
  row(n, (i) =>
    B(x0 + i * 105, y + (i % 2) * 14, 80, 56, i % 3 === 1 ? 46 : 60, ROOFS[Math.floor(i + y / 20 + x0 / 20) % ROOFS.length], WALLS[Math.floor(i * 2 + y / 20 + x0 / 20) % WALLS.length], (i + y / 20 + x0 / 20) % 3 === 1 ? { style: "gable" } : { top: i % 2 ? "antenna" : "tank" }),
  );

/**
 * 모모스커피 영도점(봉래동 물양장): 선박 부품을 다루던 항만 창고를 고친 로스터리(둥근 골함석 지붕 · 셔터 · 사일로).
 * 북쪽은 부산항 바다 너머 부산항대교, 서쪽은 수리조선소(올려 둔 배 · 크레인), 봉래나루로 건너 남쪽은 물탱크 얹은 언덕 마을
 */
export const YEONGDO: World = {
  id: "yeongdo",
  w: 1200,
  h: 1500,
  base: C.ground,
  areas: [
    W(0, 0, 1200, 470),
    W(0, 0, 1200, 230, C.seaDeep),
    A(0, 470, 1200, 90, C.pave),
    A(0, 560, 440, 250, C.stone),
    A(470, 780, 520, 50, C.pave),
    ...roadX(840, 0, 1200),
    A(0, 920, 1200, 30, C.pave),
    ...stairs(560, 950, 1500, 50),
  ],
  objs: [
    { t: "over", x: 0, y: 140, w: 1200, kind: "bridge" },
    ...row(10, (i) => P(40 + i * 125, 492, "bollard")),
    P(160, 430, "boat"),
    P(520, 420, "boat"),
    P(800, 440, "boat"),
    P(1060, 330, "cruise"),
    P(220, 760, "ship"),
    P(390, 640, "crane"),
    B(20, 580, 150, 60, 80, "metal", "stone", { style: "arch", pat: "metal", roll: true, win: false }),
    B(500, 580, 360, 80, 110, "charcoal", "metal-hi", { style: "arch", pat: "metal", roll: true, win: false, sign: "MOMOS COFFEE" }),
    P(910, 780, "silo"),
    B(990, 610, 180, 70, 90, "clay", "ivory", { pat: "brick", top: "tank" }),
    P(700, 815, "bench"),
    P(520, 815, "flowers"),
    ...houses(980, 20, 5),
    ...houses(980, 640, 5),
    ...houses(1160, 20, 5),
    ...houses(1160, 640, 5),
    ...houses(1340, 20, 5),
    ...houses(1340, 640, 5),
  ],
  labels: [
    { x: 600, y: 300, text: "부산항 바다" },
    { x: 600, y: 60, text: "부산항대교" },
    { x: 220, y: 560, text: "수리조선소" },
    { x: 1000, y: 885, text: "봉래나루로" },
  ],
  start: { x: 620, y: 800 },
};

const MURAL = ["sky", "butter", "rose", "teal", "lilac", "tangerine"];
/**
 * 마린시티: 허리가 휜 초고층들(왼쪽 셋 · 오른쪽 둘) 사이, 아파트 1층에 모모스커피와 앞 작은 정원 →
 * 마린시티1로 → 방파제 산책로(바다 쪽 벽화) → 해운대 바다, 광안대교(2층 현수교) · 요트
 */
export const MARINE: World = {
  id: "marine",
  w: 1300,
  h: 1480,
  base: C.ground,
  areas: [
    A(540, 640, 280, 90, C.lawn, undefined, 24),
    A(650, 640, 60, 90, C.pave),
    ...roadX(740, 0, 1300),
    A(0, 820, 1300, 30, C.pave),
    A(0, 850, 1300, 150, C.pave),
    ...row(17, (i) => A(i * 80, 1000, 80, 40, `var(--${MURAL[i % MURAL.length]})`, "water")),
    W(0, 1040, 1300, 440),
    W(0, 1280, 1300, 200, C.seaDeep),
  ],
  objs: [
    ...row(3, (i) => B(30 + i * 170, 40 - (i % 2) * 30, 150, 90, 440 + (i % 2) * 40, ["navy", "indigo", "navy"][i], "sky", { style: "curve", pat: "glass", top: "crown", win: false })),
    B(560, 230, 240, 80, 330, "charcoal", "porcelain", { pat: "glass", sign: "MOMOS COFFEE", signAt: "base", awning: "espresso" }),
    ...row(2, (i) => B(860 + i * 210, 60 + i * 30, 180, 80, 420 - i * 30, "teal", "mint-glass", { style: "curve", pat: "glass", win: false })),
    T(580, 700, "topiary"),
    T(780, 700, "topiary"),
    P(610, 670, "flowers"),
    P(750, 670, "flowers"),
    ...row(12, (i) => T(50 + i * 110, 815, i % 3 ? "round" : "pine")),
    ...row(7, (i) => P(60 + i * 200, 900, "lamp")),
    ...row(5, (i) => P(160 + i * 250, 960, "bench")),
    ...row(10, (i) => P(70 + i * 130, 996, "fence")),
    P(300, 1160, "yacht"),
    P(980, 1120, "yacht"),
    P(640, 1220, "yacht"),
    { t: "over", x: 0, y: 1370, w: 1300, kind: "suspension" },
  ],
  labels: [
    { x: 240, y: 620, text: "초고층 숲" },
    { x: 650, y: 930, text: "방파제 산책로" },
    { x: 650, y: 1080, text: "해운대 바다" },
    { x: 1100, y: 1440, text: "광안대교" },
  ],
  start: { x: 680, y: 712 },
};

/**
 * 북항 친수공원: 부산항대교가 보이는 바다 → 바다 쪽 해안 조망대 · 보행덱 → 넓은 잔디 공원(초화원 · 수경시설 · 파고라) →
 * 공원을 가로지르는 경관수로(다리 둘) → 공중 보행 덱 → 도로 → 물결 지붕 국제여객터미널. 동쪽 인공섬엔 짓고 있는 오페라하우스
 */
export const BUKHANG: World = {
  id: "bukhang",
  w: 1300,
  h: 1650,
  base: C.ground,
  areas: [
    W(0, 0, 1300, 520),
    W(0, 0, 1300, 220, C.seaDeep),
    Walk(860, 280, 440, 240, C.ground),
    Walk(300, 400, 140, 120, C.pave),
    A(0, 520, 1300, 80, C.pave),
    A(0, 600, 1300, 560, C.lawn),
    W(0, 840, 1300, 80, C.stream),
    Walk(300, 840, 80, 80),
    Walk(900, 840, 80, 80),
    A(600, 600, 60, 240, C.pave),
    A(600, 920, 60, 240, C.pave),
    ...roadX(1220, 0, 1300),
    A(0, 1300, 1300, 350, C.pave),
  ],
  objs: [
    { t: "over", x: 0, y: 140, w: 1300, kind: "bridge" },
    P(500, 330, "cruise"),
    P(1060, 500, "sails"),
    P(1240, 500, "crane"),
    ...row(3, (i) => P(940 + i * 120, 512, "fence")),
    ...row(2, (i) => P(340 + i * 60, 404, "bollard")),
    ...row(7, (i) => P(40 + i * 200, 590, "lamp")),
    P(630, 720, "fountain"),
    P(240, 770, "pergola"),
    P(1040, 770, "pergola"),
    ...row(8, (i) => P(100 + i * 150, 690, "flowers")),
    ...row(6, (i) => T(120 + i * 210, 1010, i % 2 ? "cherry" : "round")),
    ...row(4, (i) => P(200 + i * 300, 1100, "bench")),
    { t: "over", x: 640, y: 1150, w: 660, kind: "deck" },
    B(120, 1340, 760, 90, 160, "teal", "porcelain", { style: "wave", pat: "glass", win: false, sign: "국제여객터미널" }),
    B(960, 1380, 260, 70, 120, "charcoal", "stone"),
  ],
  labels: [
    { x: 650, y: 60, text: "부산항대교" },
    { x: 370, y: 380, text: "해안 조망대" },
    { x: 1080, y: 250, text: "오페라하우스(공사 중)" },
    { x: 200, y: 880, text: "경관수로" },
    { x: 400, y: 640, text: "초화원" },
  ],
  start: { x: 540, y: 760 },
};
