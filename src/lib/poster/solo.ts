/**
 * '내 점수' 사진: 큰 점수와 내 캐릭터를 어떻게 놓을지 5가지.
 * 점수 위에 앉기 · 점수에 기대기 · 점수 뒤에서 빼꼼 · 팻말 들기 · 크게 앞에(점수는 스티커)
 */
import { box, brand, caption, measure, mmss, type Pen, pct, plate, type PosterData, score, shadow, stand, text, type Theme } from "./kit";
import { back, type Scene } from "./scenes";

export type SoloPose = "sit" | "lean" | "peek" | "sign" | "big";
export const SOLO_POSES: { id: SoloPose; name: string }[] = [
  { id: "sit", name: "점수 위에 앉기" },
  { id: "lean", name: "점수에 기대기" },
  { id: "peek", name: "뒤에서 빼꼼" },
  { id: "sign", name: "팻말 들기" },
  { id: "big", name: "크게 앞에" },
];

const big = (p: Pen, s: string, x: number, y: number, size: number, t: Theme, align: CanvasTextAlign = "center") =>
  text(p, s, x, y, { size, color: t.pop, align, num: true, italic: true, weight: 800 });

export function solo(p: Pen, d: PosterData, t: Theme, pose: SoloPose, scene: Scene) {
  const story = p.h > 1500;
  const me = d.me;
  const sc = score(me, d.setCount);
  const ground = p.h - (story ? 420 : 300) - (d.caption.trim() ? 100 : 0);
  back(p, scene, t, ground);
  brand(p, t, story ? 150 : 80);

  if (pose === "sit") {
    // 점수 글자 윗선에 걸터앉은 모습: 발끝만 글자에 살짝 걸친다
    const size = story ? 360 : 280;
    const m = measure(p, sc, size);
    big(p, sc, p.w / 2, ground, size, t);
    const ch = story ? 440 : 330;
    stand(p, me.id, p.w / 2 + m.w * 0.1, ground - m.ascent + ch * 0.06, ch, -5);
  }
  if (pose === "lean") {
    // 점수는 왼쪽, 캐릭터는 오른쪽에 서서 점수 쪽으로 기울어 기댄다
    const size = story ? 300 : 240;
    const m = measure(p, sc, size);
    const x = 80;
    big(p, sc, x, ground, size, t, "left");
    const ch = story ? 520 : 400;
    const cx = Math.min(p.w - ch * 0.38, x + m.w + ch * 0.28);
    shadow(p, cx, ground, ch * 0.55, "pen");
    stand(p, me.id, cx, ground, ch, -12);
  }
  if (pose === "peek") {
    // 캐릭터가 큰 점수 뒤에 숨어 위로 고개만 쏙
    const size = story ? 420 : 320;
    const m = measure(p, sc, size);
    const ch = story ? 640 : 480;
    stand(p, me.id, p.w / 2, ground - m.ascent * 0.35, ch, 6);
    box(p, p.w / 2 - m.w / 2 - 40, ground - m.ascent * 0.62, m.w + 80, m.ascent * 0.62 + 40, 40, t.bg);
    big(p, sc, p.w / 2, ground, size, t);
  }
  if (pose === "sign") {
    // 머리 위로 점수 팻말을 번쩍
    const ch = story ? 560 : 420;
    const cx = p.w / 2;
    const signW = story ? 620 : 520;
    const signH = story ? 300 : 230;
    const signTop = ground - ch * 0.95 - signH - 30;
    box(p, cx - 12, signTop + signH - 10, 24, ch * 0.5, 8, "rattan-deep");
    box(p, cx - signW / 2, signTop, signW, signH, 32, t.panel);
    text(p, sc, cx, signTop + signH * 0.8, { size: signH * 0.75, color: t.ink, align: "center", num: true, italic: true, weight: 800 });
    shadow(p, cx, ground, ch * 0.55, "pen");
    stand(p, me.id, cx, ground, ch);
  }
  if (pose === "big") {
    // 캐릭터가 화면을 채우고, 점수는 오른쪽 위 둥근 스티커
    const ch = story ? 900 : 640;
    shadow(p, p.w / 2, ground, ch * 0.5, "pen");
    stand(p, me.id, p.w / 2, ground, ch);
    const r = story ? 170 : 140;
    const sx = p.w - r - 50;
    const sy = (story ? 330 : 230) + r;
    p.ctx.save();
    p.ctx.translate(sx, sy);
    p.ctx.rotate(0.2);
    p.ctx.fillStyle = p.c(t.pop);
    p.ctx.beginPath();
    p.ctx.arc(0, 0, r, 0, Math.PI * 2);
    p.ctx.fill();
    p.ctx.restore();
    text(p, sc, sx, sy + r * 0.22, { size: r * 0.7, color: t.bg, align: "center", num: true, italic: true, weight: 800 });
  }

  // 아래: 이름 · LV · 날짜 · 정답률 · 시간
  const y = ground + (story ? 110 : 90);
  plate(p, p.w / 2, y - 64, p.w - 160, 150, t);
  text(p, `${me.name}  LV ${me.level}`, p.w / 2, y, { size: 52, color: t.ink, align: "center" });
  text(p, `${d.date} · ${d.setCount}세트 · ${pct(me.correct, me.graded)}% · ${mmss(me.timeMs)}`, p.w / 2, y + 56, { size: 32, color: t.ink, align: "center", weight: 600, alpha: 0.8 });
  caption(p, d.caption, t, p.h - (story ? 150 : 80));
}
