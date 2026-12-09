#!/usr/bin/env node
// 디자인 규칙 검사 (globals.css 맨 위 규칙). npm run build 전에 자동으로 돈다.
// 어기면 파일:줄과 이유를 찍고 실패한다.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "src");

/** [이름, 정규식, 설명] — 클래스 문자열이 있는 tsx/ts 파일에 적용 */
const RULES = [
  ["글자 크기", /\btext-\[\d/, "text-cap · body · lead · title · stat · hero · clock 중 하나"],
  ["기본 글자 크기", /\btext-(xs|sm|base|lg|xl|[2-9]xl)\b/, "Tailwind 기본 크기 대신 7단계 토큰"],
  ["자간·행간", /\b(tracking|leading)-\[/, "글자 토큰에 들어 있음"],
  ["모서리", /\brounded(-[tblr]{1,2})?-(\[|xs\b|sm\b|md\b|lg\b|xl\b|2xl\b|3xl\b)/, "rounded-card · btn · cell · mark · full"],
  ["그림자", /\bshadow-(?!none\b)[a-z0-9[]/, "그림자 없음: 면 색(bg · surface · raised)으로 구분"],
  ["임의 간격·크기", /\b-?(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|size|w|h|min-h|min-w|top|left|right|bottom|inset|inset-x|inset-y)-\[(?!max\(env)/, "Tailwind 정수 단위 (4px 격자)"],
  ["반 칸 간격", /\b-?(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|size|w|h)-(1|2|3|4|5|6|7|8)\.5\b/, "4px 격자: 0.5(2px) 말고 반 칸 금지"],
  ["기본 팔레트", /\b(bg|text|border|ring|outline|fill|stroke|from|to|via|decoration|divide)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)\b/, "globals.css 색 토큰만"],
  ["색 코드", /#[0-9a-fA-F]{3,8}\b|rgba?\(/, "색은 globals.css 토큰으로"],
];

/** 규칙 밖으로 허락된 곳 (파일 끝 경로, 이유) */
const ALLOW = [["app/layout.tsx", /themeColor/], ["app/manifest.ts", /_color:/]];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : /\.(tsx|ts)$/.test(name) ? [p] : [];
  });
}

const problems = [];
for (const file of walk(SRC)) {
  const rel = file.slice(SRC.length + 1);
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (line.trim().startsWith("//") || line.trim().startsWith("*")) return;
      if (ALLOW.some(([f, re]) => rel.endsWith(f) && re.test(line))) return;
      for (const [name, re, hint] of RULES) {
        const m = line.match(re);
        if (m) problems.push(`src/${rel}:${i + 1}  ${name}: "${m[0]}" → ${hint}`);
      }
    });
}

// 작은 글씨 대비 4.5:1 (WCAG AA): 글자색 토큰 × 배경 토큰
const css = readFileSync(join(SRC, "app/globals.css"), "utf8");
const token = (n) => css.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(token(a)), lum(token(b))].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const PAIRS = [
  ["text", ["bg", "surface", "raised"]],
  ["sub", ["bg", "surface", "raised"]],
  ["accent", ["bg", "surface", "raised"]],
  ["alt", ["bg", "surface", "raised"]],
  ["on-accent", ["accent", "alt", "ok", "bad", "warn"]],
  ["ok", ["surface", "raised"]],
  ["bad", ["surface", "raised"]],
  ["warn", ["surface", "raised"]],
];
for (const [fg, bgs] of PAIRS) {
  for (const bg of bgs) {
    const r = ratio(fg, bg);
    const need = 4.5;
    if (r < need) problems.push(`globals.css  대비: ${fg} on ${bg} = ${r.toFixed(2)} (< ${need})`);
  }
}

if (problems.length) {
  console.error(`디자인 규칙 위반 ${problems.length}건\n` + problems.join("\n"));
  process.exit(1);
}
console.log("디자인 규칙 통과");
