/**
 * 인스타 공유 이미지(캔버스)의 공용 도구: 테마 색(globals.css 토큰을 읽어 옴) · 글꼴 · 글자 · 도형.
 * 색 코드는 쓰지 않는다. 테마는 토큰 이름만 고르고, 실제 값은 그릴 때 화면의 CSS 변수에서 읽는다.
 */
import type { SetRecord } from "@/lib/types";

export type Format = "story" | "feed";
export const SIZE: Record<Format, { w: number; h: number }> = { story: { w: 1080, h: 1920 }, feed: { w: 1080, h: 1350 } };

export interface Theme {
  id: string;
  name: string;
  /** CSS 변수 이름 (-- 뺀 것) */
  bg: string;
  ink: string;
  /** 강조 (큰 숫자 · 1등) */
  pop: string;
  /** 판 · 칸 */
  panel: string;
}

export const THEMES: Theme[] = [
  { id: "ivory", name: "아이보리", bg: "ivory", ink: "accent", pop: "alt", panel: "ivory-deep" },
  { id: "ink", name: "잉크", bg: "accent", ink: "on-accent", pop: "spoon-gold", panel: "sub" },
  { id: "coral", name: "코랄", bg: "alt", ink: "on-accent", pop: "accent", panel: "blush" },
  { id: "sage", name: "세이지", bg: "sage", ink: "accent", pop: "on-accent", panel: "porcelain" },
  { id: "butter", name: "버터", bg: "butter", ink: "accent", pop: "alt", panel: "porcelain" },
  { id: "sky", name: "하늘", bg: "sky", ink: "accent", pop: "indigo", panel: "porcelain" },
  { id: "lilac", name: "라일락", bg: "lilac", ink: "accent", pop: "plum", panel: "porcelain" },
  { id: "rose", name: "로즈", bg: "rose", ink: "accent", pop: "cherry", panel: "porcelain" },
  { id: "tangerine", name: "귤", bg: "tangerine", ink: "accent", pop: "porcelain", panel: "butter" },
  { id: "forest", name: "숲", bg: "forest", ink: "on-accent", pop: "butter", panel: "leaf" },
  { id: "teal", name: "청록", bg: "teal", ink: "on-accent", pop: "butter", panel: "sky-deep" },
  { id: "plum", name: "자두", bg: "plum", ink: "on-accent", pop: "rose", panel: "beret-berry" },
  { id: "espresso", name: "에스프레소", bg: "espresso", ink: "porcelain", pop: "butter", panel: "roast-medium" },
];

export interface Person {
  id: string;
  name: string;
  correct: number;
  graded: number;
  timeMs: number | null;
  level: number;
  me: boolean;
}

export interface PosterData {
  date: string;
  setCount: number;
  title: string;
  room: boolean;
  teamRate: number | null;
  /** 단체 사진: 순위대로 */
  people: Person[];
  me: Person;
  sets: SetRecord[];
  beans: string[];
  note: string;
  /** 사용자가 적은 한마디 */
  caption: string;
}

export interface Pen {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  c: (name: string) => string;
  sans: string;
  num: string;
  face: (id: string) => HTMLImageElement | undefined;
}

export function makePen(ctx: CanvasRenderingContext2D, format: Format, faces: Map<string, HTMLImageElement>): Pen {
  const root = getComputedStyle(document.documentElement);
  const fontOf = (cls: string) => {
    const el = document.createElement("span");
    el.className = cls;
    document.body.appendChild(el);
    const f = getComputedStyle(el).fontFamily;
    el.remove();
    return f;
  };
  return {
    ctx,
    ...SIZE[format],
    c: (name) => root.getPropertyValue(`--${name}`).trim(),
    sans: getComputedStyle(document.body).fontFamily,
    num: fontOf("num"),
    face: (id) => faces.get(id),
  };
}

interface TextOpt {
  size: number;
  color: string;
  weight?: number;
  align?: CanvasTextAlign;
  num?: boolean;
  italic?: boolean;
  alpha?: number;
  max?: number;
}

export function text(p: Pen, s: string, x: number, y: number, o: TextOpt) {
  const { ctx } = p;
  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.fillStyle = p.c(o.color);
  ctx.textAlign = o.align ?? "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `${o.italic ? "italic " : ""}${o.weight ?? 700} ${o.size}px ${o.num ? p.num : p.sans}`;
  let str = s;
  if (o.max) while (str.length > 1 && ctx.measureText(str).width > o.max) str = str.slice(0, -2) + "…";
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** 한국어 줄바꿈: 어절 단위로 max 폭 안에 넣고, lines 줄을 넘으면 … */
export function wrap(p: Pen, s: string, x: number, y: number, o: TextOpt & { max: number; lineH: number; lines: number }) {
  const { ctx } = p;
  ctx.save();
  ctx.font = `${o.weight ?? 700} ${o.size}px ${p.sans}`;
  const out: string[] = [];
  let cur = "";
  for (const word of s.replace(/\s+/g, " ").split(" ")) {
    const next = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(next).width > o.max && cur) {
      out.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) out.push(cur);
  ctx.restore();
  const shown = out.slice(0, o.lines);
  if (out.length > o.lines) shown[o.lines - 1] += "…";
  shown.forEach((line, i) => text(p, line, x, y + i * o.lineH, { ...o, max: undefined }));
  return shown.length;
}

export function box(p: Pen, x: number, y: number, w: number, h: number, r: number, fill: string, alpha = 1) {
  const { ctx } = p;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = p.c(fill);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.restore();
}

export function face(p: Pen, id: string, cx: number, cy: number, size: number, rot = 0) {
  const img = p.face(id);
  if (!img) return;
  p.ctx.save();
  p.ctx.translate(cx, cy);
  if (rot) p.ctx.rotate((rot * Math.PI) / 180);
  p.ctx.drawImage(img, -size / 2, -size / 2, size, size);
  p.ctx.restore();
}

/** 캐릭터 그림(200 칸)에서 발바닥은 아래에서 5% 위. 발을 y 에 딛게 세운다 */
export const FOOT = 0.95;
export function stand(p: Pen, id: string, cx: number, feetY: number, size: number, rot = 0) {
  face(p, id, cx, feetY - size * FOOT + size / 2, size, rot);
}

/** 글자 뒤 받침: 장면(돗자리 · 잔디) 위에서도 이름표가 읽히게 */
export function plate(p: Pen, cx: number, top: number, w: number, h: number, t: Theme) {
  box(p, cx - w / 2, top, w, h, 28, t.bg, 0.88);
}

/** 바닥 그림자 */
export function shadow(p: Pen, cx: number, y: number, w: number, color: string) {
  p.ctx.save();
  p.ctx.globalAlpha = 0.25;
  p.ctx.fillStyle = p.c(color);
  p.ctx.beginPath();
  p.ctx.ellipse(cx, y, w / 2, w / 10, 0, 0, Math.PI * 2);
  p.ctx.fill();
  p.ctx.restore();
}

/** 같은 그림이 늘 같게 나오는 의사 난수 (별 · 종이 조각) */
export function seeded(seed: number) {
  let x = seed;
  return () => ((x = (x * 9301 + 49297) % 233280) / 233280);
}

/** 큰 점수 글자의 폭 · 윗선 (앉히기 · 기대기에 씀) */
export function measure(p: Pen, s: string, size: number) {
  p.ctx.save();
  p.ctx.font = `italic 800 ${size}px ${p.num}`;
  const m = p.ctx.measureText(s);
  p.ctx.restore();
  return { w: m.width, ascent: m.actualBoundingBoxAscent };
}

/** 위쪽 브랜드 줄 */
export function brand(p: Pen, theme: Theme, y: number) {
  text(p, "MOMOS COFFEE", p.w / 2, y, { size: 40, color: theme.ink, weight: 800, align: "center", num: true, italic: true });
  text(p, "ROAD TO KCTC 2028", p.w / 2, y + 44, { size: 26, color: theme.ink, weight: 700, align: "center", num: true, alpha: 0.6 });
}

/** 사용자가 적은 한마디: 아래쪽에 크게 */
export function caption(p: Pen, s: string, t: Theme, y: number) {
  if (!s.trim()) return;
  wrap(p, `“${s.trim()}”`, p.w / 2, y, { size: 40, color: t.ink, align: "center", max: p.w - 180, lineH: 54, lines: 2 });
}

export const score = (m: Person, sets: number) => `${m.correct}/${m.graded || sets}`;
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
export const mmss = (ms: number | null) => (ms === null ? "—" : `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, "0")}`);
