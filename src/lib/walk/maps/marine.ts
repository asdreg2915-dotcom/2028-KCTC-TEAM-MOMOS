import type { World } from "../world.ts";
import { A, B, C, P, T, W, crossing, roadX, row } from "./kit.ts";

const MURAL = ["sky", "butter", "rose", "teal", "lilac", "tangerine"];
/**
 * 마린시티와 동쪽 동백섬까지: 허리가 휜 초고층들 사이 아파트 1층 모모스커피 + 앞 작은 정원 → 마린시티1로(차 · 버스) →
 * 방파제 산책로 '영화의 거리'(조형물 · 바다 쪽 벽화) → 해운대 바다 · 광안대교. 동쪽엔 더베이101과 요트,
 * 소나무 숲 동백섬 · 둥근 지붕 누리마루 · 등대
 */
export const MARINE: World = {
  id: "marine",
  w: 2300,
  h: 1480,
  base: C.ground,
  areas: [
    A(540, 640, 280, 90, C.lawn, undefined, 24),
    A(650, 640, 60, 90, C.pave),
    ...roadX(740, 0, 1720),
    ...crossing(660, 740),
    A(0, 820, 1720, 30, C.pave),
    A(0, 850, 2300, 150, C.pave),
    ...row(29, (i) => A(i * 80, 1000, 80, 40, `var(--${MURAL[i % MURAL.length]})`, "water")),
    W(0, 1040, 2300, 440),
    W(0, 1280, 2300, 200, C.seaDeep),
    A(1720, 0, 580, 850, C.lawn),
    A(1760, 760, 500, 60, C.pave, undefined, 30),
    A(1980, 160, 60, 600, C.pave),
  ],
  objs: [
    ...row(3, (i) => B(30 + i * 170, 40 - (i % 2) * 30, 150, 90, 440 + (i % 2) * 40, ["navy", "indigo", "navy"][i], "sky", { style: "curve", pat: "glass", top: "crown", win: false })),
    B(560, 230, 240, 80, 330, "charcoal", "porcelain", { pat: "glass", sign: "MOMOS COFFEE", signAt: "base", awning: "espresso" }),
    ...row(2, (i) => B(860 + i * 210, 60 + i * 30, 180, 80, 420 - i * 30, "teal", "mint-glass", { style: "curve", pat: "glass", win: false })),
    B(1320, 400, 330, 90, 130, "charcoal", "porcelain", { pat: "glass", sign: "더베이101", top: "garden", win: false }),
    T(580, 700, "topiary"),
    T(780, 700, "topiary"),
    P(610, 670, "flowers"),
    P(750, 670, "flowers"),
    P(300, 780, "car"),
    P(1200, 805, "car"),
    P(900, 790, "bus"),
    P(500, 845, "busstop"),
    P(1400, 845, "vending"),
    ...row(15, (i) => T(50 + i * 110, 835, i % 3 ? "round" : "pine")),
    ...row(11, (i) => P(60 + i * 200, 900, "lamp")),
    ...row(6, (i) => P(260 + i * 260, 950, "sculpture")),
    ...row(8, (i) => P(160 + i * 260, 965, "bench")),
    ...row(18, (i) => P(70 + i * 125, 996, "fence")),
    P(300, 1160, "yacht"),
    P(980, 1120, "yacht"),
    P(1400, 1100, "yacht"),
    P(1500, 1180, "yacht"),
    P(1620, 1120, "yacht"),
    ...row(6, (i) => T(1760 + i * 90, 80, "pine")),
    ...row(6, (i) => T(1800 + i * 85, 300, i % 2 ? "pine" : "round")),
    ...row(5, (i) => T(1760 + (i % 2) * 400, 480 + i * 60, "pine")),
    P(2010, 700, "pavilion"),
    P(2220, 990, "lighthouse"),
    { t: "over", x: 0, y: 1370, w: 1800, kind: "suspension" },
  ],
  labels: [
    { x: 240, y: 620, text: "초고층 숲" },
    { x: 650, y: 930, text: "영화의 거리" },
    { x: 650, y: 1080, text: "해운대 바다" },
    { x: 1500, y: 1440, text: "광안대교" },
    { x: 2010, y: 560, text: "동백섬 · 누리마루" },
  ],
  start: { x: 680, y: 712 },
};
