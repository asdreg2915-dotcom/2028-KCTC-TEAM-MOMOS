/**
 * 인스타 공유 이미지 사진 종류. 단체 사진 1 + 개인 3 (기록 카드 · 답안지 · 포스터).
 * 캐릭터는 그릴 때마다 지금 꾸미기로 다시 만든 그림(face)을 쓴다.
 */
import { box, brand, face, mmss, type Pen, pct, type PosterData, text, type Theme, wrap } from "./kit";

export type Kind = "group" | "card" | "sheet" | "hero";
export const KINDS: { id: Kind; name: string; group?: boolean }[] = [
  { id: "group", name: "단체 사진", group: true },
  { id: "card", name: "기록 카드" },
  { id: "sheet", name: "답안지" },
  { id: "hero", name: "포스터" },
];

export function draw(p: Pen, kind: Kind, d: PosterData, t: Theme) {
  box(p, 0, 0, p.w, p.h, 0, t.bg);
  if (kind === "group") group(p, d, t);
  else if (kind === "card") card(p, d, t);
  else if (kind === "sheet") sheet(p, d, t);
  else hero(p, d, t);
}

const head = (d: PosterData) => `${d.date} · ${d.setCount}세트`;

function group(p: Pen, d: PosterData, t: Theme) {
  const story = p.h > 1500;
  let y = story ? 150 : 90;
  brand(p, t, y);
  y += story ? 170 : 130;
  text(p, head(d), p.w / 2, y, { size: 56, color: t.ink, align: "center" });
  text(p, `${d.room ? "함께 푼 세션" : "같은 날 기록"} · ${d.people.length}명`, p.w / 2, y + 56, { size: 32, color: t.ink, align: "center", weight: 500, alpha: 0.7 });
  if (d.teamRate !== null) {
    y += story ? 300 : 220;
    text(p, `${d.teamRate}%`, p.w / 2, y, { size: story ? 220 : 160, color: t.pop, align: "center", num: true, italic: true, weight: 800 });
    text(p, "팀 정답률", p.w / 2, y + 56, { size: 32, color: t.ink, align: "center", alpha: 0.7 });
  }
  // 단체 사진: 테이블 판 위에 나란히. 4명 넘으면 두 줄
  const people = d.people.slice(0, 8);
  const cols = people.length <= 4 ? Math.max(people.length, 1) : Math.ceil(people.length / 2);
  const rows = Math.ceil(people.length / cols);
  const cell = Math.min(story ? 360 : 300, (p.w - 120) / cols);
  const rowH = cell + 190;
  const blockH = rows * rowH;
  const free = p.h - (story ? 200 : 90) - (y + 100);
  const top = y + 100 + Math.max(0, (free - blockH) / 2);
  box(p, 40, top - 30, p.w - 80, rows * rowH + 40, 48, t.panel, 0.7);
  people.forEach((person, i) => {
    const r = Math.floor(i / cols);
    const inRow = Math.min(cols, people.length - r * cols);
    const cx = p.w / 2 + (i % cols - (inRow - 1) / 2) * cell;
    const cy = top + r * rowH + cell / 2;
    face(p, person.id, cx, cy, cell * 0.92);
    const by = top + r * rowH + cell + 40;
    text(p, `${i + 1}위`, cx, by, { size: 30, color: i === 0 ? t.pop : t.ink, align: "center", num: true, weight: 800 });
    text(p, person.name, cx, by + 46, { size: 34, color: t.ink, align: "center", max: cell - 16 });
    text(p, `${person.correct}/${person.graded} · ${mmss(person.timeMs)}`, cx, by + 92, { size: 32, color: t.ink, align: "center", num: true, alpha: 0.75 });
  });
}

function card(p: Pen, d: PosterData, t: Theme) {
  const story = p.h > 1500;
  const me = d.me;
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

function sheet(p: Pen, d: PosterData, t: Theme) {
  const story = p.h > 1500;
  const me = d.me;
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

function hero(p: Pen, d: PosterData, t: Theme) {
  const story = p.h > 1500;
  const me = d.me;
  text(p, `${me.correct}/${me.graded || d.setCount}`, p.w / 2, story ? 760 : 560, { size: story ? 520 : 400, color: t.pop, align: "center", num: true, italic: true, weight: 800, alpha: 0.9 });
  brand(p, t, story ? 150 : 80);
  const big = story ? 900 : 640;
  face(p, me.id, p.w / 2, story ? 1060 : 760, big);
  let y = story ? 1600 : 1180;
  text(p, me.name, p.w / 2, y, { size: 72, color: t.ink, align: "center" });
  text(p, `${head(d)} · ${mmss(me.timeMs)}`, p.w / 2, y + 56, { size: 32, color: t.ink, align: "center", weight: 500, alpha: 0.7 });
  if (story && d.note.trim()) {
    y += 130;
    wrap(p, `“${d.note.trim()}”`, p.w / 2, y, { size: 36, color: t.ink, align: "center", max: p.w - 200, lineH: 50, lines: 2 });
  }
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
