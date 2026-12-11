import type { World } from "../world.ts";
import { A, B, C, P, T, W, Walk, row, stairs } from "./kit.ts";

/**
 * 온천천 시민공원(길게): 아래로 꺼진 개천 양쪽에 둔치 산책로 · 잔디 비탈 · 위쪽 둑길 벚나무.
 * 서쪽은 물탱크 얹은 아파트, 동쪽 위는 차양 단 작은 가게들(카페거리).
 * 구간마다: 벚꽃길 · 징검다리 → 노란 유채꽃 비탈 · 계단식 수변 무대 → 다리와 카페거리 → 도시철도 고가 · 두 번째 징검다리
 */
export const ONCHEONCHEON: World = {
  id: "oncheoncheon",
  w: 1300,
  h: 2800,
  base: C.lawn,
  areas: [
    A(0, 0, 260, 2800, C.ground),
    A(260, 0, 80, 2800, C.pave),
    A(340, 0, 80, 2800, C.lawnDeep),
    A(420, 0, 70, 2800, C.pave),
    W(490, 0, 180, 2800, C.stream),
    A(670, 0, 70, 2800, C.pave),
    A(740, 0, 80, 2800, C.lawnDeep),
    A(820, 0, 60, 2800, C.pave),
    A(880, 0, 420, 2800, C.ground),
    A(340, 900, 80, 600, "var(--butter)"),
    A(740, 900, 80, 600, "var(--butter)"),
    ...stairs(340, 1150, 1330, 80),
    Walk(260, 380, 620, 70),
    Walk(260, 1600, 620, 70),
    Walk(260, 2100, 620, 70),
    ...row(5, (i) => Walk(494 + i * 35, 660, 38, 38, C.stone, 14)),
    ...row(5, (i) => Walk(494 + i * 35, 2560, 38, 38, C.stone, 14)),
  ],
  objs: [
    { t: "over", x: 0, y: 2380, w: 1300, kind: "rail" },
    ...row(10, (i) => B(20, 40 + i * 280, 200, 60, 150, ["navy", "teal", "charcoal"][i % 3], "stone", { top: i % 2 ? "antenna" : "tank" })),
    ...row(13, (i) => B(900, 20 + i * 210, 240, 60, i % 2 ? 80 : 100, ["clay", "charcoal", "teal", "cherry"][i % 4], ["ivory", "porcelain", "butter", "rose"][i % 4], { style: i % 3 === 0 ? "gable" : "box", awning: ["teal", "cherry", "tangerine", "navy"][i % 4], sign: ["커피", "빵", "꽃집", "카페", "분식"][i % 5], signAt: "base" })),
    ...row(13, (i) => P(1200, 90 + i * 210, i % 3 ? "vending" : "trash")),
    ...row(8, (i) => T(300, 40 + i * 112, "cherry")),
    ...row(8, (i) => T(850, 90 + i * 112, "cherry")),
    ...row(12, (i) => T(300, 1560 + i * 104, i % 2 ? "cherry" : "round")),
    ...row(12, (i) => T(850, 1600 + i * 104, i % 2 ? "round" : "cherry")),
    ...row(9, (i) => P(455, 170 + i * 300, "lamp")),
    ...row(9, (i) => P(705, 240 + i * 300, "lamp")),
    ...row(6, (i) => P(380 + (i % 2) * 400, 960 + Math.floor(i / 2) * 170, "flowers")),
    P(455, 560, "gym"),
    P(705, 1100, "gym"),
    P(455, 1900, "gym"),
    P(380, 1460, "bench"),
    P(780, 560, "bench"),
    P(780, 1980, "bench"),
    P(560, 300, "heron"),
    P(600, 1500, "heron"),
    P(540, 2300, "heron"),
    P(550, 1060, "duck"),
    P(620, 640, "duck"),
    P(570, 1900, "duck"),
  ],
  labels: [
    { x: 580, y: 120, text: "온천천" },
    { x: 580, y: 740, text: "징검다리" },
    { x: 380, y: 1120, text: "수변 무대" },
    { x: 580, y: 1000, text: "유채꽃 비탈" },
    { x: 1100, y: 1200, text: "카페거리" },
    { x: 580, y: 2350, text: "도시철도 고가" },
  ],
  start: { x: 455, y: 760 },
};
