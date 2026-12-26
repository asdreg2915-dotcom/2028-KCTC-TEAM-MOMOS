import { memo } from "react";
import type { Town } from "@/lib/walk/town";
import { Prop } from "./Props";
import { bold, hash, off, thin } from "./wonk";

export type Win = { x0: number; y0: number; x1: number; y1: number };

const LEAF = ["var(--leaf)", "var(--leaf)", "var(--lawn-deep)", "var(--sage)", "var(--rose)"];

/** 나무(발 = 둥치 밑): 삐뚤한 네모 잎 또는 세모 잎, 매트한 한 색. 크기만 자리마다 조금씩 다름 */
function Tree({ x, y }: { x: number; y: number }) {
  const r = hash(x, y);
  const s = 0.95 + hash(y, x) * 0.35;
  const o = (i: number) => off(x + i, y, 5);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-26 0H32L24 9H-20Z" fill="var(--pen)" opacity={0.13} />
      <path d={`M-6 0L-5 -34H6L7 0Z`} fill="var(--roast-medium)" {...thin} />
      {r < 0.26 ? (
        <path d={`M${o(1)} -124L${38 + o(2)} -28L${-38 + o(3)} ${-26 + o(4) * 0.4}Z`} fill="var(--forest)" {...bold} />
      ) : (
        <path d={`M${-34 + o(1)} ${-30 + o(5) * 0.5}L${-29 + o(2)} ${-98 + o(3)}L${28 + o(4)} ${-104 + o(5)}L${35 + o(6)} ${-32 + o(7) * 0.5}Z`} fill={LEAF[Math.floor(((r - 0.26) / 0.74) * LEAF.length)]} {...bold} />
      )}
    </g>
  );
}

/** 작은 장식: 0 꽃 · 1 덤불 · 2 바위 · 3 풀숲 · 4 버섯(모두 직선) */
function Deco({ x, y, k }: { x: number; y: number; k: number }) {
  const at = `translate(${x} ${y})`;
  if (k === 0) {
    const c = ["var(--butter)", "var(--rose)", "var(--porcelain)", "var(--lilac)"][Math.floor(hash(x, y) * 4)];
    return (
      <g transform={at}>
        <path d="M-9 0L-11 -12M2 0V-18M12 0L14 -11" stroke="var(--leaf)" strokeWidth={3} />
        <path d="M-17 -20l11 -1v10l-11 1ZM-4 -28l11 1v10l-11 -1ZM9 -20l11 -1v10l-11 1Z" fill={c} {...thin} />
      </g>
    );
  }
  if (k === 1) return <path transform={at} d="M-24 0L-19 -22L4 -28L22 -17L25 0Z" fill="var(--lawn-deep)" {...thin} />;
  if (k === 2) return <path transform={at} d="M-18 0L-14 -15L4 -21L17 -12L20 0Z" fill="var(--matte)" {...thin} />;
  if (k === 3) return <path transform={at} d="M-10 0L-14 -13M0 0V-18M10 0L14 -13" stroke="var(--leaf)" strokeWidth={4} />;
  return (
    <g transform={at}>
      <path d="M-4 0V-12H4V0Z" fill="var(--porcelain)" {...thin} />
      <path d="M-14 -10L-8 -22H8L14 -10Z" fill="var(--cherry)" {...thin} />
    </g>
  );
}

/**
 * 나무 · 장식 · 가로등 · 건물(extra)을 한 층에: 보이는 칸(win) 안만, side 로 캐릭터보다 북쪽(뒤) · 남쪽(앞)을 나눔(가까운 것부터 그리면 위가 가려짐).
 * far(멀리) = 나무만 동그란 점 하나씩(한 path 로 가볍게)
 */
type Item = { y: number; el: React.ReactNode };

/** 캐릭터 앞뒤를 가르는 발 줄들(건물 · 나무 · 장식 · 소품의 y, 정렬): 캐릭터가 이 중 하나를 넘을 때만 다시 그리면 됨 */
export function floraYs(town: Town, win: Win, extra: Item[]) {
  const ys = extra.map((t) => t.y);
  const inWin = (x: number, y: number) => x > win.x0 && x < win.x1 && y > win.y0 && y < win.y1;
  for (let i = 0; i < town.trees.length; i += 2) if (inWin(town.trees[i], town.trees[i + 1])) ys.push(town.trees[i + 1]);
  const d = town.deco ?? [];
  for (let i = 0; i < d.length; i += 3) if (inWin(d[i], d[i + 1])) ys.push(d[i + 1]);
  for (const q of town.props) if (inWin(q.x, q.y)) ys.push(q.y);
  return ys.sort((a, b) => a - b);
}

export const Flora = memo(function Flora({ town, win, far, side, heroY, extra }: { town: Town; win: Win; far: boolean; side: "behind" | "ahead"; heroY: number; extra: Item[] }) {
  const inWin = (x: number, y: number) => x > win.x0 && x < win.x1 && y > win.y0 && y < win.y1;
  const pick = (y: number) => (side === "behind" ? y <= heroY : y > heroY);
  const t = town.trees;
  if (far) {
    let d = "";
    if (side === "behind") for (let i = 0; i < t.length; i += 2) d += `M${t[i]} ${t[i + 1] - 60}h.1`;
    return (
      <g>
        {d && <path d={d} stroke="var(--leaf)" strokeWidth={80} strokeLinecap="square" />}
        {extra.map((it) => it.el)}
      </g>
    );
  }
  const items: Item[] = [...extra];
  for (let i = 0; i < t.length; i += 2) if (inWin(t[i], t[i + 1]) && pick(t[i + 1])) items.push({ y: t[i + 1], el: <Tree key={`t${i}`} x={t[i]} y={t[i + 1]} /> });
  const d = town.deco ?? [];
  for (let i = 0; i < d.length; i += 3) if (inWin(d[i], d[i + 1]) && pick(d[i + 1])) items.push({ y: d[i + 1], el: <Deco key={`d${i}`} x={d[i]} y={d[i + 1]} k={d[i + 2]} /> });
  town.props.forEach((p, i) => {
    if (!inWin(p.x, p.y) || !pick(p.y)) return;
    items.push({ y: p.y, el: <Prop key={`p${i}`} k={p.k} x={p.x} y={p.y} /> });
  });
  items.sort((a, b) => a.y - b.y);
  return <g>{items.map((it) => it.el)}</g>;
});
