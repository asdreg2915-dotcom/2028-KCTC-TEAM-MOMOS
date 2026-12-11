import type { World } from "../world.ts";
import { A, B, C, P, T, W, Walk, roadX, roadY, row, wallX, wallY } from "./kit.ts";

/**
 * 모모스커피 온천장 본점: 시대가 다른 주택 네 채(붉은 벽돌 박공집 · 물탱크 얹은 2층 양옥 · 모임지붕 집 · 유리 커피바)를
 * 한 담장 안에 묶고, 가운데 철거한 자리는 정원(대나무 숲 · 고양이). 담장 문은 온천천 쪽 길로.
 * 북쪽엔 고가 1호선, 서쪽엔 유리 돔 허심청과 노천 족욕탕
 */
export const ONCHEONJANG: World = {
  id: "oncheonjang",
  w: 1200,
  h: 1500,
  base: C.ground,
  areas: [
    ...roadX(300, 0, 830),
    A(412, 450, 376, 580, C.lawn),
    A(560, 640, 220, 40, C.pave, undefined, 20),
    A(680, 680, 108, 100, C.pave, undefined, 20),
    ...roadY(830, 0, 1500),
    A(900, 0, 30, 1500, C.pave),
    W(930, 0, 130, 1500, C.stream),
    A(1060, 0, 140, 1500, C.lawn),
    Walk(830, 1180, 370, 60),
    A(40, 690, 300, 80, C.pave, undefined, 30),
  ],
  objs: [
    { t: "over", x: 0, y: 170, w: 1200, kind: "rail" },
    B(30, 430, 300, 90, 130, "charcoal", "stone", { pat: "glass", top: "dome", sign: "허심청", win: false }),
    P(190, 740, "footbath"),
    wallX(400, 440, 400),
    wallY(400, 450, 590),
    wallX(400, 1030, 400),
    wallY(788, 450, 250),
    wallY(788, 780, 250),
    B(430, 470, 150, 70, 76, "charcoal", "clay", { style: "gable", pat: "brick" }),
    B(612, 470, 160, 66, 104, "stone", "butter", { pat: "brick", top: "tank" }),
    B(430, 820, 150, 60, 90, "teal", "porcelain", { style: "hip" }),
    B(612, 840, 160, 60, 110, "charcoal", "ivory", { pat: "glass", win: false, sign: "MOMOS", signAt: "base", awning: "espresso" }),
    ...row(7, (i) => T(428, 670 + i * 24, "bamboo")),
    ...row(5, (i) => T(470 + i * 70, 805, "bamboo")),
    T(640, 760),
    P(560, 760, "cat"),
    P(520, 690, "table"),
    P(720, 650, "flowers"),
    ...row(4, (i) => B(20 + i * 95, 860 + (i % 2) * 16, 76, 56, 64, ["clay", "teal", "navy", "cherry"][i], ["porcelain", "butter", "rose", "sky"][i], { top: i % 2 ? "antenna" : "tank" })),
    ...row(4, (i) => B(20 + i * 95, 1080, 76, 56, 70, ["forest", "clay", "navy", "teal"][i], ["lemon", "porcelain", "mint-glass", "rose"][i], i % 2 ? { style: "gable" } : { top: "tank" })),
    ...row(3, (i) => B(430 + i * 130, 1110, 110, 60, 80, ["teal", "charcoal", "clay"][i], ["porcelain", "sky", "rose"][i], { awning: ["cherry", "teal", "tangerine"][i] })),
    ...row(13, (i) => T(1130, 40 + i * 115, "cherry")),
    P(990, 520, "heron"),
    P(980, 900, "duck"),
  ],
  labels: [
    { x: 300, y: 110, text: "1호선 온천장역" },
    { x: 190, y: 800, text: "노천 족욕탕" },
    { x: 995, y: 620, text: "온천천" },
    { x: 690, y: 735, text: "본점 정원" },
  ],
  start: { x: 745, y: 742 },
};

/**
 * 도모헌(옛 부산시장 관사): 모임지붕 본채와 별채, 앞 잔디밭을 바꾼 '소소풍 정원'(완만한 단 · 평상 쉼터 · 휴게 테이블),
 * 생태 수변 연못정원(갈대), 조형소나무정원, 조각과 기념수가 있는 참여정원, 둘레는 관사 시절 숲
 */
export const DOMOHEON: World = {
  id: "domoheon",
  w: 1200,
  h: 1500,
  base: C.lawn,
  areas: [
    ...[560, 690, 820].map((y) => A(200, y, 800, 100, C.lawnDeep, undefined, 40)),
    ...[560, 690, 820].map((y) => A(220, y, 760, 4, C.stone)),
    A(570, 500, 60, 1000, C.pave),
    A(160, 950, 880, 44, C.pave, undefined, 22),
    W(840, 1030, 240, 150, C.stream, 70),
    Walk(900, 1100, 120, 30, C.rattan),
  ],
  objs: [
    B(380, 300, 440, 110, 90, "charcoal", "porcelain", { style: "hip", sign: "도모헌" }),
    B(880, 330, 170, 80, 70, "charcoal", "ivory", { style: "hip" }),
    ...row(11, (i) => T(60 + i * 110, 110, "pine")),
    ...row(11, (i) => T(110 + i * 105, 220, i % 2 ? "pine" : "round")),
    ...row(9, (i) => T(70, 360 + i * 120, "pine")),
    ...row(9, (i) => T(1130, 360 + i * 120, "pine")),
    P(320, 650, "platform"),
    P(880, 650, "platform"),
    P(460, 780, "table"),
    P(760, 780, "table"),
    P(300, 900, "flowers"),
    P(900, 900, "flowers"),
    ...row(6, (i) => P(850 + i * 46, 1030 + (i % 2) * 150, "reeds")),
    P(1080, 1110, "rock"),
    P(940, 1050, "heron"),
    ...[[220, 1080], [320, 1050], [420, 1100], [260, 1200], [380, 1210]].map(([x, y]) => T(x, y, "topiary")),
    P(680, 1080, "sculpture"),
    P(760, 1160, "sculpture"),
    T(700, 1260),
    T(820, 1280, "cherry"),
    P(520, 1300, "lamp"),
    P(680, 1300, "lamp"),
  ],
  labels: [
    { x: 600, y: 540, text: "소소풍 정원" },
    { x: 960, y: 1210, text: "연못정원" },
    { x: 310, y: 1270, text: "조형소나무정원" },
    { x: 730, y: 1210, text: "참여정원" },
    { x: 600, y: 1450, text: "정문" },
  ],
  start: { x: 600, y: 530 },
};

/**
 * 온천천 시민공원: 아래로 꺼진 개천 양쪽에 둔치 산책로 · 잔디 비탈 · 위쪽 둑길(벚나무),
 * 서쪽은 물탱크 얹은 아파트, 동쪽 위는 차양 단 작은 가게들(카페거리). 다리 둘 · 징검다리, 백로 · 오리, 운동기구
 */
export const ONCHEONCHEON: World = {
  id: "oncheoncheon",
  w: 1100,
  h: 1700,
  base: C.lawn,
  areas: [
    A(0, 0, 220, 1700, C.ground),
    A(220, 0, 80, 1700, C.pave),
    A(300, 0, 80, 1700, C.lawnDeep),
    A(380, 0, 70, 1700, C.pave),
    W(450, 0, 180, 1700, C.stream),
    A(630, 0, 70, 1700, C.pave),
    A(700, 0, 80, 1700, C.lawnDeep),
    A(780, 0, 60, 1700, C.pave),
    A(840, 0, 260, 1700, C.ground),
    Walk(220, 380, 620, 70),
    Walk(220, 1240, 620, 70),
    ...row(5, (i) => Walk(454 + i * 35, 860, 38, 38, C.stone, 14)),
  ],
  objs: [
    { t: "over", x: 0, y: 700, w: 1100, kind: "rail" },
    ...row(6, (i) => B(20, 40 + i * 280, 170, 60, 150, ["navy", "teal", "charcoal"][i % 3], "stone", { top: i % 2 ? "antenna" : "tank" })),
    ...row(8, (i) => B(860, 20 + i * 210, 220, 60, i % 2 ? 80 : 100, ["clay", "charcoal", "teal", "cherry"][i % 4], ["ivory", "porcelain", "butter", "rose"][i % 4], { style: i % 3 === 0 ? "gable" : "box", awning: ["teal", "cherry", "tangerine", "navy"][i % 4], sign: ["커피", "빵", "꽃집", "카페"][i % 4], signAt: "base" })),
    ...row(15, (i) => T(260, 40 + i * 112, "cherry")),
    ...row(15, (i) => T(810, 90 + i * 112, "cherry")),
    ...row(5, (i) => P(415, 170 + i * 330, "lamp")),
    ...row(5, (i) => P(665, 240 + i * 330, "lamp")),
    P(415, 560, "gym"),
    P(665, 1100, "gym"),
    P(340, 1000, "bench"),
    P(740, 560, "bench"),
    P(520, 300, "heron"),
    P(560, 1500, "heron"),
    P(510, 1060, "duck"),
    P(580, 640, "duck"),
  ],
  labels: [
    { x: 540, y: 120, text: "온천천" },
    { x: 540, y: 940, text: "징검다리" },
    { x: 960, y: 1660, text: "카페거리" },
    { x: 540, y: 670, text: "도시철도 고가" },
  ],
  start: { x: 415, y: 900 },
};
