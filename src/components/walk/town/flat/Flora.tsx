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

/** 나무 한 그루(발 = 둥치 밑): 둥근 활엽수 · 뾰족 침엽수 · 분홍 꽃나무. 아래 옅은 둥근 그림자 */
function Tree({ x, y }: { x: number; y: number }) {
  const r = hash(x, y);
  const s = 0.85 + hash(y, x) * 0.35;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={30} ry={9} fill="var(--pen)" opacity={0.14} />
      <rect x={-7} y={-34} width={14} height={34} rx={5} fill="var(--roast-medium)" {...o} />
      {r < 0.3 ? (
        <path d="M0 -128L34 -60H22L42 -24H-42L-22 -60H-34Z" fill="var(--forest)" {...o} />
      ) : (
        <g>
          <circle cx={0} cy={-74} r={44} fill={r < 0.38 ? "var(--rose)" : "var(--leaf)"} {...o} />
          <circle cx={-14} cy={-90} r={14} fill={r < 0.38 ? "var(--porcelain)" : "var(--lawn)"} opacity={0.7} />
          {r < 0.38 && <path d="M18 -70h.1M-20 -58h.1M6 -100h.1" stroke="var(--porcelain)" strokeWidth={8} strokeLinecap="round" />}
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
