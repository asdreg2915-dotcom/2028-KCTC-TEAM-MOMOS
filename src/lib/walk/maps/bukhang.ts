import type { World } from "../world.ts";
import { A, B, C, P, T, W, Walk, crossingY, roadX, roadY, row } from "./kit.ts";

const X = 800; // 서쪽 부산역 구역 폭: 그 오른쪽이 친수공원
/**
 * 북항 친수공원과 서쪽 부산역까지: 부산역(유리 둥근 지붕) · 역 광장 · 철길을 건너는 공중 보행 덱 →
 * 바다 쪽 해안 조망대 · 넓은 잔디 공원(초화원 · 수경시설 · 파고라) · 공원을 가로지르는 경관수로 →
 * 물결 지붕 국제여객터미널. 바다 너머 부산항대교, 동쪽 인공섬엔 짓고 있는 오페라하우스
 */
export const BUKHANG: World = {
  id: "bukhang",
  w: 2100,
  h: 1650,
  base: C.ground,
  areas: [
    W(X, 0, 1300, 520),
    W(X, 0, 1300, 220, C.seaDeep),
    Walk(X + 860, 280, 440, 240, C.ground),
    Walk(X + 300, 400, 140, 120, C.pave),
    A(X, 520, 1300, 80, C.pave),
    A(X, 600, 1300, 560, C.lawn),
    W(X, 840, 1300, 80, C.stream),
    Walk(X + 300, 840, 80, 80),
    Walk(X + 900, 840, 80, 80),
    A(X + 600, 600, 60, 240, C.pave),
    A(X + 600, 920, 60, 240, C.pave),
    ...roadX(1220, 0, 2100),
    A(X, 1300, 1300, 350, C.pave),
    ...row(6, (i) => A(40, 60 + i * 70, 640, 6, "var(--metal)")),
    ...row(6, (i) => A(40, 80 + i * 70, 640, 6, "var(--metal)")),
    ...roadY(700, 0, 1220, 80),
    ...crossingY(700, 1000, 80),
    A(0, 920, 700, 300, C.pave),
  ],
  objs: [
    { t: "over", x: X, y: 140, w: 1300, kind: "bridge" },
    B(40, 520, 620, 120, 170, "charcoal", "porcelain", { style: "arch", pat: "glass", sign: "부산역", win: false }),
    ...row(4, (i) => T(80 + i * 170, 1000, "round")),
    P(200, 1120, "busstop"),
    P(460, 1120, "vending"),
    P(300, 1255, "car"),
    P(1400, 1260, "bus"),
    { t: "over", x: 260, y: 1080, w: 1000, kind: "deck" },
    P(X + 500, 330, "cruise"),
    P(X + 1060, 500, "sails"),
    P(X + 1240, 500, "crane"),
    ...row(3, (i) => P(X + 940 + i * 120, 512, "fence")),
    ...row(2, (i) => P(X + 340 + i * 60, 404, "bollard")),
    ...row(7, (i) => P(X + 40 + i * 200, 590, "lamp")),
    P(X + 630, 720, "fountain"),
    P(X + 240, 770, "pergola"),
    P(X + 1040, 770, "pergola"),
    ...row(8, (i) => P(X + 100 + i * 150, 690, "flowers")),
    ...row(6, (i) => T(X + 120 + i * 210, 1010, i % 2 ? "cherry" : "round")),
    ...row(4, (i) => P(X + 200 + i * 300, 1100, "bench")),
    B(X + 120, 1340, 760, 90, 160, "teal", "porcelain", { style: "wave", pat: "glass", win: false, sign: "국제여객터미널" }),
    B(X + 960, 1380, 260, 70, 120, "charcoal", "stone"),
    ...row(3, (i) => B(40 + i * 230, 1340, 190, 70, 140 + (i % 2) * 40, ["navy", "clay", "teal"][i], ["stone", "ivory", "porcelain"][i], { top: "tank", awning: ["cherry", "tangerine", "teal"][i] })),
  ],
  labels: [
    { x: X + 650, y: 60, text: "부산항대교" },
    { x: 360, y: 40, text: "경부선 철길" },
    { x: X + 370, y: 380, text: "해안 조망대" },
    { x: X + 1080, y: 250, text: "오페라하우스(공사 중)" },
    { x: X + 200, y: 880, text: "경관수로" },
    { x: X + 400, y: 640, text: "초화원" },
    { x: 760, y: 1060, text: "공중 보행 덱" },
    { x: 360, y: 960, text: "부산역 광장" },
  ],
  start: { x: X + 540, y: 760 },
};
