/**
 * 인스타 공유 이미지: 사진 종류 4가지 × 캐릭터 자리 × 배경 장면 × 테마 색 × 비율 + 한마디.
 * 단체 사진(group.ts) · 내 점수(solo.ts) · 기록 카드 · 답안지. 캐릭터는 그릴 때마다 지금 꾸미기로 다시 만든 그림.
 */
import { GROUP_POSES, type GroupPose, group } from "./group";
import { box, brand, caption, face, mmss, type Pen, pct, type PosterData, text, type Theme, wrap } from "./kit";
import { back, type Scene, sceneTheme } from "./scenes";
import { solo, SOLO_POSES, type SoloPose } from "./solo";

export type Kind = "group" | "solo" | "card" | "sheet";
export const KINDS: { id: Kind; name: string; group?: boolean; poses?: { id: string; name: string }[] }[] = [
  { id: "group", name: "단체 사진", group: true, poses: GROUP_POSES },
  { id: "solo", name: "내 점수", poses: SOLO_POSES },
  { id: "card", name: "기록 카드" },
  { id: "sheet", name: "답안지" },
];

export interface Look {
  kind: Kind;
  pose: string;
  scene: Scene;
}

export function draw(p: Pen, look: Look, d: PosterData, theme: Theme) {
  const t = sceneTheme(look.scene, theme);
  if (look.kind === "group") group(p, d, t, look.pose as GroupPose, look.scene);
  else if (look.kind === "solo") solo(p, d, t, look.pose as SoloPose, look.scene);
  else if (look.kind === "card") card(p, d, t, look.scene);
  else sheet(p, d, t, look.scene);
}

const head = (d: PosterData) => `${d.date} · ${d.setCount}세트`;

function card(p: Pen, d: PosterData, t: Theme, scene: Scene) {
  const story = p.h > 1500;
  const me = d.me;
  back(p, scene, t, (story ? 290 : 140) + (story ? 700 : 440) * 0.97);
  let y = story ? 150 : 80;
  brand(p, t, y);
  const big = story ? 700 : 440;
  y += story ? 140 : 60;
  face(p, me.id, p.w / 2, y + big / 2, big);
  y += big + (story ? 70 : 50);
  text(p, `${me.name}  LV ${me.level}`, p.w / 2, y, { size: 48, color: t.ink, align: "center" });
  text(p, head(d), p.w / 2, y + 52, { size: 32, color: t.ink, align: "center", weight: 500, alpha: 0.7 });
  y += story ? 330 : 230;
  text(p, `${me.correct}/${me.graded || d.setCount}`, p.w / 2, y, { size: story ? 260 : 190, color: t.pop, align: "center", num: true, italic: true, weight: 800 });
  y += 90;
  const col = (label: string, value: string, x: number) => {
    text(p, value, x, y, { size: 64, color: t.ink, align: "center", num: true, weight: 800 });
    text(p, label, x, y + 44, { size: 28, color: t.ink, align: "center", alpha: 0.6 });
  };
  col("정답률", `${pct(me.correct, me.graded)}%`, p.w * 0.3);
  col("시간", mmss(me.timeMs), p.w * 0.7);
  y += story ? 140 : 90;
  strip(p, d, t, y);
  caption(p, d.caption, t, p.h - (story ? 150 : 50));
}

/** 세트마다 맞힘 ✓ / 틀림 ✕ 띠 */
function strip(p: Pen, d: PosterData, t: Theme, y: number) {
  const n = d.sets.length;
  const gap = 12;
  const w = (p.w - 160 - gap * (n - 1)) / n;
  d.sets.forEach((s, i) => {
    const x = 80 + i * (w + gap);
    const ok = s.answer !== null && s.pick === s.answer;
    box(p, x, y, w, 72, 16, ok ? t.ink : t.panel, ok ? 1 : 0.9);
    text(p, s.answer === null ? "·" : ok ? "✓" : "✕", x + w / 2, y + 50, { size: 36, color: ok ? t.bg : t.ink, align: "center" });
  });
}

function sheet(p: Pen, d: PosterData, t: Theme, scene: Scene) {
  const story = p.h > 1500;
  const me = d.me;
  back(p, scene, t, p.h - (story ? 420 : 200));
  let y = story ? 150 : 80;
  brand(p, t, y);
  y += story ? 150 : 110;
  text(p, "내 답안지", 80, y, { size: 60, color: t.ink });
  text(p, head(d), 80, y + 50, { size: 30, color: t.ink, weight: 500, alpha: 0.7 });
  y += story ? 160 : 90;
  const n = d.sets.length;
  const gap = 14;
  const cw = (p.w - 160 - gap * (n - 1)) / n;
  box(p, 50, y - 30, p.w - 100, cw * 3 + gap * 2 + 190, 40, t.panel, 0.7);
  d.sets.forEach((s, i) => {
    const x = 80 + i * (cw + gap);
    text(p, String(i + 1), x + cw / 2, y + 36, { size: 36, color: t.ink, align: "center", num: true, weight: 800 });
    for (let r = 0; r < 3; r++) {
      const cy = y + 60 + r * (cw + gap);
      const isAnswer = s.answer === r;
      box(p, x, cy, cw, cw, 18, isAnswer ? t.pop : t.bg, isAnswer ? 0.35 : 1);
      const m = s.marks[r];
      if (m) mark(p, m, x + cw / 2, cy + cw / 2, cw * 0.28, t.ink);
    }
    const ok = s.answer !== null && s.pick === s.answer;
    text(p, s.answer === null ? "" : ok ? "✓" : "✕", x + cw / 2, y + 60 + 3 * (cw + gap) + 44, { size: 40, color: t.ink, align: "center" });
  });
  y += cw * 3 + gap * 2 + (story ? 320 : 240);
  const size = story ? 520 : 300;
  face(p, me.id, p.w - 80 - size / 2, y + size / 2, size);
  text(p, `${me.correct}/${me.graded || d.setCount}`, 80, y + 170, { size: 180, color: t.pop, num: true, italic: true, weight: 800 });
  text(p, `${me.name} · ${pct(me.correct, me.graded)}% · ${mmss(me.timeMs)}`, 80, y + 240, { size: 34, color: t.ink, max: p.w - size - 180 });
  if (d.beans.length) wrap(p, `원두 ${d.beans.join(", ")}`, 80, y + 300, { size: 28, color: t.ink, weight: 500, alpha: 0.7, max: p.w - size - 180, lineH: 40, lines: 3 });
}

/** 답안지 표시: O 는 동그라미, △ 는 세모, 예전 X 는 엇갈린 두 줄 (글자 대신 펜으로 그린 모양) */
function mark(p: Pen, m: "o" | "tri" | "x", cx: number, cy: number, r: number, color: string) {
  const { ctx } = p;
  ctx.save();
  ctx.strokeStyle = p.c(color);
  ctx.lineWidth = r * 0.28;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  if (m === "o") ctx.arc(cx, cy, r, 0, Math.PI * 2);
  else if (m === "tri") {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.95, cy + r * 0.75);
    ctx.lineTo(cx - r * 0.95, cy + r * 0.75);
    ctx.closePath();
  } else {
    ctx.moveTo(cx - r, cy - r);
    ctx.lineTo(cx + r, cy + r);
    ctx.moveTo(cx + r, cy - r);
    ctx.lineTo(cx - r, cy + r);
  }
  ctx.stroke();
  ctx.restore();
}
