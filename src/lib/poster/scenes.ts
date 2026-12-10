/**
 * 공유 이미지 배경 장면. 캐릭터가 서는 바닥선(ground)을 받아 그 높이에 테이블 · 돗자리 · 창틀 등을 깐다.
 * 색은 테마 토큰을 먼저 쓰고, 자연물(잔디 · 해 · 별)만 그림 토큰을 쓴다. 밤하늘은 테마를 덮어쓴다.
 */
import { box, type Pen, seeded, type Theme } from "./kit";

export type Scene = "plain" | "rays" | "table" | "picnic" | "night" | "cafe" | "party";
export const SCENES: { id: Scene; name: string }[] = [
  { id: "plain", name: "단색" },
  { id: "rays", name: "햇살" },
  { id: "table", name: "커핑 테이블" },
  { id: "picnic", name: "소풍" },
  { id: "night", name: "밤하늘" },
  { id: "cafe", name: "카페 창가" },
  { id: "party", name: "축하 파티" },
];

/** 장면이 색을 정하는 경우 (밤하늘은 늘 남색 + 밝은 글자) */
export function sceneTheme(scene: Scene, t: Theme): Theme {
  if (scene === "night") return { ...t, bg: "indigo", ink: "porcelain", pop: "butter", panel: "plum" };
  return t;
}

function circle(p: Pen, x: number, y: number, r: number, color: string, alpha = 1) {
  p.ctx.save();
  p.ctx.globalAlpha = alpha;
  p.ctx.fillStyle = p.c(color);
  p.ctx.beginPath();
  p.ctx.arc(x, y, r, 0, Math.PI * 2);
  p.ctx.fill();
  p.ctx.restore();
}

function cloud(p: Pen, x: number, y: number, s: number) {
  for (const [dx, dy, r] of [[0, 0, 1], [0.9, 0.15, 0.75], [-0.9, 0.2, 0.7], [0.4, -0.45, 0.7]]) circle(p, x + dx * s, y + dy * s, r * s, "porcelain", 0.9);
}

function rays(p: Pen, cx: number, cy: number, color: string, alpha: number) {
  const { ctx } = p;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = p.c(color);
  const R = p.h * 1.2;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, a, a + Math.PI / 36);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function back(p: Pen, scene: Scene, t: Theme, ground: number) {
  box(p, 0, 0, p.w, p.h, 0, t.bg);
  const rnd = seeded(7);
  if (scene === "rays") rays(p, p.w / 2, ground - p.h * 0.18, t.panel, 0.45);
  if (scene === "table") {
    // 커핑 테이블: 바닥선부터 아래는 테이블 면, 가장자리에 줄 · 커핑 잔
    box(p, 0, ground - 10, p.w, p.h - ground + 10, 0, t.panel);
    box(p, 0, ground - 16, p.w, 12, 0, t.ink, 0.25);
    box(p, 0, ground + 40, p.w, 6, 0, t.ink, 0.08);
  }
  if (scene === "picnic") {
    circle(p, p.w - 170, 230, 90, "butter");
    cloud(p, 200, 300, 70);
    cloud(p, p.w - 320, 470, 50);
    // 잔디 언덕 + 체크 돗자리 (사람들이 앉는 곳)
    p.ctx.save();
    p.ctx.fillStyle = p.c("sage");
    p.ctx.beginPath();
    p.ctx.ellipse(p.w / 2, ground + p.h * 0.45, p.w * 1.1, p.h * 0.55, 0, 0, Math.PI * 2);
    p.ctx.fill();
    p.ctx.restore();
    const matW = p.w - 120;
    const matH = Math.min(260, p.h - ground);
    const n = 8;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++) box(p, 60 + (i * matW) / n, ground - 40 + (j * matH) / 3, matW / n + 1, matH / 3 + 1, 0, (i + j) % 2 ? "porcelain" : "cherry", 0.85);
    for (let i = 0; i < 14; i++) circle(p, rnd() * p.w, ground + matH + rnd() * (p.h - ground - matH), 8, "leaf", 0.7);
  }
  if (scene === "night") {
    for (let i = 0; i < 70; i++) circle(p, rnd() * p.w, rnd() * ground, 2 + rnd() * 5, "butter", 0.5 + rnd() * 0.5);
    circle(p, p.w - 200, 260, 90, "butter");
    circle(p, p.w - 160, 230, 80, t.bg);
    p.ctx.save();
    p.ctx.fillStyle = p.c("plum");
    p.ctx.globalAlpha = 0.6;
    p.ctx.beginPath();
    p.ctx.ellipse(p.w / 2, ground + 20, p.w * 0.6, 70, 0, 0, Math.PI * 2);
    p.ctx.fill();
    p.ctx.restore();
  }
  if (scene === "cafe") {
    // 창: 위쪽 큰 창틀 + 창살, 아래는 원목 선반 바닥, 양옆 화분
    const top = 60;
    const wh = ground - top - 140;
    box(p, 70, top, p.w - 140, wh, 36, "sky", 0.55);
    box(p, p.w / 2 - 8, top, 16, wh, 0, "porcelain");
    box(p, 70, top + wh / 2 - 8, p.w - 140, 16, 0, "porcelain");
    box(p, 0, ground - 10, p.w, p.h - ground + 10, 0, "rattan", 0.55);
    for (const x of [p.w - 110]) {
      box(p, x - 50, ground - 120, 100, 110, 20, "rattan-deep");
      for (const [dx, dy] of [[0, -170], [-40, -140], [40, -140], [0, -220]]) circle(p, x + dx, ground + dy, 50, "leaf");
    }
  }
  if (scene === "party") {
    rays(p, p.w / 2, ground - p.h * 0.25, t.panel, 0.3);
    const colors = [t.pop, "butter", "sky", "rose", "mint-glass", "tangerine"];
    for (let i = 0; i < 90; i++) {
      p.ctx.save();
      p.ctx.translate(rnd() * p.w, rnd() * p.h);
      p.ctx.rotate(rnd() * Math.PI);
      p.ctx.fillStyle = p.c(colors[i % colors.length]);
      p.ctx.fillRect(-10, -5, 20, 10);
      p.ctx.restore();
    }
  }
}
