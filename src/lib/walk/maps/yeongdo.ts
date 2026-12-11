import type { World } from "../world.ts";
import { A, B, C, P, W, Walk, crossing, roadX, row, stairs } from "./kit.ts";

const ROOFS = ["teal", "cherry", "navy", "clay", "forest", "sky-deep"];
const WALLS = ["lemon", "rose", "porcelain", "sky", "mint-glass", "butter"];
/** 영도 언덕 마을: 알록달록 작은 집, 옥상마다 물탱크 */
const houses = (y: number, x0: number, n: number) =>
  row(n, (i) => {
    const k = Math.floor(i + y / 20 + x0 / 20);
    return B(x0 + i * 105, y + (i % 2) * 14, 80, 56, k % 3 === 1 ? 46 : 60, ROOFS[k % ROOFS.length], WALLS[(k * 2) % WALLS.length], k % 3 === 1 ? { style: "gable" } : { top: k % 2 ? "antenna" : "tank" });
  });

/**
 * 모모스커피 영도점(봉래동 물양장, 옛 항만 창고 로스터리)과 그 둘레:
 * 서쪽 = 남포동으로 건너가는 영도대교 · 벽화 골목 깡깡이 예술마을 · 봉래시장 좌판,
 * 가운데 = 수리조선소(올려 둔 배 · 크레인) · 둥근 골함석 창고 매장 · 사일로, 북쪽 바다 너머 부산항대교,
 * 남쪽 = 봉래나루로(차 · 버스 · 횡단보도) 건너 계단 골목과 물탱크 얹은 언덕 마을
 */
export const YEONGDO: World = {
  id: "yeongdo",
  w: 2000,
  h: 1700,
  base: C.ground,
  areas: [
    W(0, 0, 2000, 470),
    W(0, 0, 2000, 230, C.seaDeep),
    Walk(220, 0, 110, 470),
    A(220, 0, 8, 470, "var(--metal)"),
    A(322, 0, 8, 470, "var(--metal)"),
    A(0, 470, 2000, 90, C.pave),
    A(0, 560, 660, 270, C.pave),
    A(680, 560, 440, 250, C.stone),
    A(1120, 780, 500, 50, C.pave),
    ...roadX(840, 0, 2000),
    ...crossing(1290, 840),
    A(0, 920, 2000, 30, C.pave),
    A(0, 960, 640, 240, C.pave),
    ...stairs(660, 950, 1700, 44),
    ...stairs(1260, 950, 1700, 50),
  ],
  objs: [
    { t: "over", x: 900, y: 140, w: 1100, kind: "bridge" },
    ...row(16, (i) => P(380 + i * 105, 492, "bollard")),
    P(560, 420, "boat"),
    P(900, 430, "boat"),
    P(1450, 420, "boat"),
    P(1800, 330, "cruise"),
    ...row(4, (i) => B(20 + i * 160, 590 + (i % 2) * 20, 130, 60, 80, ["clay", "teal", "navy", "cherry"][i], ["ivory", "porcelain", "butter", "stone"][i], { pat: "mural", top: i % 2 ? "tank" : undefined })),
    ...row(3, (i) => B(40 + i * 200, 740, 160, 40, 50, "metal", "metal-hi", { style: "arch", pat: "metal", roll: true, win: false })),
    P(900, 760, "ship"),
    P(1080, 640, "crane"),
    B(700, 580, 150, 60, 80, "metal", "stone", { style: "arch", pat: "metal", roll: true, win: false }),
    B(1160, 580, 360, 80, 110, "charcoal", "metal-hi", { style: "arch", pat: "metal", roll: true, win: false, sign: "MOMOS COFFEE" }),
    P(1570, 780, "silo"),
    B(1650, 610, 180, 70, 90, "clay", "ivory", { pat: "brick", top: "tank" }),
    B(1860, 600, 130, 60, 70, "metal", "stone", { style: "arch", pat: "metal", roll: true, win: false }),
    P(1380, 815, "bench"),
    P(1180, 815, "flowers"),
    P(1640, 815, "vending"),
    P(400, 878, "car"),
    P(1500, 900, "car"),
    P(1000, 905, "bus"),
    P(1180, 945, "busstop"),
    P(1720, 945, "trash"),
    ...row(7, (i) => P(60 + i * 90, 1050, "stall")),
    ...row(7, (i) => P(60 + i * 90, 1160, "stall")),
    ...houses(980, 720, 5),
    ...houses(980, 1340, 6),
    ...houses(1160, 720, 5),
    ...houses(1160, 1340, 6),
    ...houses(1340, 720, 5),
    ...houses(1340, 1340, 6),
    ...houses(1520, 720, 5),
    ...houses(1520, 1340, 6),
    ...houses(1260, 20, 6),
    ...houses(1460, 20, 6),
  ],
  labels: [
    { x: 1000, y: 300, text: "부산항 바다" },
    { x: 1450, y: 60, text: "부산항대교" },
    { x: 275, y: 90, text: "영도대교 → 남포동" },
    { x: 320, y: 560, text: "깡깡이 예술마을" },
    { x: 900, y: 560, text: "수리조선소" },
    { x: 1800, y: 885, text: "봉래나루로" },
    { x: 320, y: 985, text: "봉래시장" },
  ],
  start: { x: 1340, y: 805 },
};
