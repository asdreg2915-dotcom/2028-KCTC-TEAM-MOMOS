import { memo } from "react";
import type { Town } from "@/lib/walk/town";
import { BackBench } from "../StrollGround";
import { pen } from "./RpgGround";

export type Win = { x0: number; y0: number; x1: number; y1: number };

const o = pen(1.4);
const hash = (x: number, y: number) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * 나무 한 그루(발 = 둥치 밑): 뭉게뭉게 활엽수(잎 덩어리 셋 + 아래 그늘 + 위 빛) · 층층 침엽수 · 분홍 꽃나무.
 * 크기 · 기울기를 자리마다 조금씩 달리하고, 발밑에 옅은 둥근 그림자
 */
function Tree({ x, y }: { x: number; y: number }) {
  const r = hash(x, y);
  const s = 0.78 + hash(y, x) * 0.3;
  const flip = hash(x + 3, y) < 0.5 ? -1 : 1;
  const leaf = r < 0.38 ? "var(--rose)" : r < 0.7 ? "var(--leaf)" : "var(--lawn-deep)";
  return (
    <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
      <ellipse cx={6} cy={0} rx={34} ry={10} fill="var(--pen)" opacity={0.14} />
      <path d="M-6 0q2-20 0-38h12q-2 18 0 38Z" fill="var(--roast-medium)" {...o} />
      {r < 0.28 ? (
        <g>
          <path d="M0 -130L28 -86H14L40 -46H22L48 -14H-48L-22 -46H-40L-14 -86H-28Z" fill="var(--forest)" {...o} />
          <path d="M-4 -118L-18 -92M-6 -78L-26 -52M-8 -40L-34 -20" stroke="var(--lawn)" strokeWidth={3} strokeLinecap="round" opacity={0.5} />
        </g>
      ) : (
        <g>
          <path d="M-46 -54a24 24 0 0 1 10-40a30 30 0 0 1 52-6a24 24 0 0 1 30 32a22 22 0 0 1-16 34a26 26 0 0 1-40 4a24 24 0 0 1-36-24Z" fill={leaf} {...o} />
          <path d="M-36 -46a22 22 0 0 0 30 18a26 26 0 0 0 40-4" fill="none" stroke="var(--pen)" strokeWidth={10} strokeLinecap="round" opacity={0.08} />
          <path d="M-24 -92a20 20 0 0 1 26-10" fill="none" stroke="var(--porcelain)" strokeWidth={6} strokeLinecap="round" opacity={0.45} />
          {r < 0.38 && <path d="M18 -70h.1M-20 -58h.1M6 -100h.1M28 -90h.1M-30 -80h.1" stroke="var(--porcelain)" strokeWidth={7} strokeLinecap="round" />}
          {r >= 0.38 && r < 0.5 && <path d="M14 -64h.1M-18 -76h.1M24 -86h.1" stroke="var(--cherry)" strokeWidth={7} strokeLinecap="round" />}
        </g>
      )}
    </g>
  );
}

/** 작은 장식: 0 꽃 · 1 덤불 · 2 바위 · 3 풀숲 · 4 버섯 */
function Deco({ x, y, k }: { x: number; y: number; k: number }) {
  if (k === 0) {
    const c = ["var(--butter)", "var(--rose)", "var(--porcelain)", "var(--lilac)"][Math.floor(hash(x, y) * 4)];
    return (
      <g transform={`translate(${x} ${y})`}>
        {[-10, 0, 10].map((dx, i) => (
          <g key={i}>
            <path d={`M${dx} 0v-${10 + i * 3}`} stroke="var(--leaf)" strokeWidth={3} />
            <circle cx={dx} cy={-12 - i * 3} r={6} fill={c} {...o} />
          </g>
        ))}
      </g>
    );
  }
  if (k === 1) return <path d={`M${x - 26} ${y}a14 14 0 0 1 8-22a16 16 0 0 1 30-4a13 13 0 0 1 14 26Z`} fill="var(--lawn-deep)" {...o} />;
  if (k === 2) return <path d={`M${x - 18} ${y}l4-16l12-6l14 6l6 16Z`} fill="var(--metal-hi)" {...o} />;
  if (k === 3) return <path d={`M${x - 12} ${y}l-4-14M${x} ${y}v-18M${x + 12} ${y}l4-14`} stroke="var(--forest)" strokeWidth={4} strokeLinecap="round" />;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-4} y={-12} width={8} height={12} rx={3} fill="var(--porcelain)" {...o} />
      <path d="M-14 -10a14 12 0 0 1 28 0Z" fill="var(--cherry)" {...o} />
      <circle cx={-4} cy={-15} r={2.5} fill="var(--porcelain)" />
    </g>
  );
}

/** 산책 코스 가로등(위에 따뜻한 등) */
function Lamp({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={12} ry={4} fill="var(--pen)" opacity={0.14} />
      <rect x={x - 3} y={y - 92} width={6} height={92} fill="var(--charcoal)" {...o} />
      <rect x={x - 11} y={y - 112} width={22} height={22} rx={6} fill="var(--butter)" {...o} />
      <path d={`M${x - 14} ${y - 112}h28l-6-8h-16Z`} fill="var(--charcoal)" {...o} />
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
        {d && <path d={d} stroke="var(--leaf)" strokeWidth={90} strokeLinecap="round" />}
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
    if (p.k === "lamp") items.push({ y: p.y, el: <Lamp key={`l${i}`} x={p.x} y={p.y} /> });
    else if (p.k === "bench") items.push({ y: p.y, el: <BackBench key={`b${i}`} x={p.x} y={p.y} /> });
  });
  items.sort((a, b) => a.y - b.y);
  return <g>{items.map((it) => it.el)}</g>;
});
