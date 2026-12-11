import { line, open, PEN } from "@/components/shelf/MascotParts";
import type { Over, Prop } from "@/lib/walk/world";

/** 그림 지도 소품: 바닥선(y)이 발 자리. 손그림 선(PEN)으로 캐릭터와 같은 느낌 */
export function PropArt({ p }: { p: Prop }) {
  const { x, y } = p;
  switch (p.kind) {
    case "bench":
      return (
        <g>
          <rect x={x - 24} y={y - 22} width={48} height={8} rx={3} fill="var(--rattan)" {...line} />
          <rect x={x - 24} y={y - 12} width={48} height={8} rx={3} fill="var(--rattan-deep)" {...line} />
          <path d={`M${x - 18} ${y - 4} v6 M${x + 18} ${y - 4} v6`} {...open} />
        </g>
      );
    case "lamp":
      return (
        <g>
          <path d={`M${x} ${y} V${y - 64}`} {...open} stroke="var(--charcoal)" strokeWidth={4} />
          <circle cx={x} cy={y - 70} r={8} fill="var(--butter)" {...line} />
        </g>
      );
    case "crane":
      return (
        <g>
          <path d={`M${x - 36} ${y} L${x - 10} ${y - 150} M${x + 36} ${y} L${x + 10} ${y - 150}`} {...open} stroke="var(--tangerine)" strokeWidth={8} />
          <rect x={x - 22} y={y - 176} width={44} height={30} rx={4} fill="var(--tangerine)" {...line} />
          <path d={`M${x} ${y - 170} L${x + 90} ${y - 300}`} {...open} stroke="var(--cherry)" strokeWidth={7} />
          <path d={`M${x + 90} ${y - 300} V${y - 230}`} {...open} strokeWidth={2} />
        </g>
      );
    case "boat":
      return (
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="3s" repeatCount="indefinite" />
          <path d={`M${x - 52} ${y - 12} L${x + 52} ${y - 12} L${x + 38} ${y + 10} L${x - 38} ${y + 10} Z`} fill="var(--cherry)" {...line} />
          <rect x={x - 18} y={y - 34} width={36} height={22} rx={4} fill="var(--porcelain)" {...line} />
        </g>
      );
    case "cruise":
      return (
        <g>
          <path d={`M${x - 150} ${y - 20} L${x + 150} ${y - 20} L${x + 120} ${y + 20} L${x - 130} ${y + 20} Z`} fill="var(--porcelain)" {...line} />
          <rect x={x - 110} y={y - 50} width={200} height={30} rx={6} fill="var(--porcelain)" {...line} />
          <rect x={x - 80} y={y - 74} width={130} height={24} rx={6} fill="var(--porcelain)" {...line} />
          <rect x={x + 60} y={y - 104} width={22} height={34} rx={4} fill="var(--cherry)" {...line} />
          <path d={`M${x - 100} ${y - 35} H${x + 80} M${x - 120} ${y} H${x + 110}`} {...open} stroke="var(--sky-deep)" strokeWidth={4} strokeDasharray="10 8" />
        </g>
      );
    case "flowers":
      return (
        <g>
          <ellipse cx={x} cy={y - 4} rx={26} ry={9} fill="var(--leaf)" />
          {["cherry", "butter", "lilac", "rose", "tangerine"].map((c, i) => (
            <circle key={c} cx={x - 18 + i * 9} cy={y - 8 - (i % 2) * 5} r={5} fill={`var(--${c})`} stroke={PEN} strokeWidth={1.4} />
          ))}
        </g>
      );
    case "rock":
      return <ellipse cx={x} cy={y - 6} rx={20} ry={12} fill="var(--metal-hi)" {...line} />;
    case "footbath":
      return (
        <g>
          <rect x={x - 50} y={y - 34} width={100} height={36} rx={16} fill="var(--stone)" {...line} />
          <rect x={x - 40} y={y - 26} width={80} height={20} rx={10} fill="var(--sky)" />
          {[-20, 0, 20].map((d) => (
            <path key={d} d={`M${x + d} ${y - 36} c -6 -8, 6 -14, 0 -22`} {...open} stroke="var(--porcelain)" strokeWidth={3}>
              <animate attributeName="opacity" values="0.9;0.2;0.9" dur={`${2 + d / 40}s`} repeatCount="indefinite" />
            </path>
          ))}
        </g>
      );
    case "sails":
      return (
        <g>
          <rect x={x - 110} y={y - 30} width={220} height={30} rx={6} fill="var(--stone)" {...line} />
          <path d={`M${x - 100} ${y - 30} C ${x - 90} ${y - 120}, ${x - 40} ${y - 170}, ${x - 10} ${y - 180} C ${x - 30} ${y - 120}, ${x - 30} ${y - 70}, ${x - 20} ${y - 30} Z`} fill="var(--porcelain)" {...line} />
          <path d={`M${x - 20} ${y - 30} C ${x - 10} ${y - 140}, ${x + 40} ${y - 200}, ${x + 70} ${y - 210} C ${x + 50} ${y - 140}, ${x + 50} ${y - 80}, ${x + 60} ${y - 30} Z`} fill="var(--porcelain)" {...line} />
          <path d={`M${x + 60} ${y - 30} C ${x + 70} ${y - 100}, ${x + 90} ${y - 130}, ${x + 110} ${y - 140} C ${x + 100} ${y - 90}, ${x + 100} ${y - 60}, ${x + 108} ${y - 30} Z`} fill="var(--porcelain)" {...line} />
        </g>
      );
  }
}

/** 머리 위로 지나가는 것: 고가 철길(달리는 지하철) · 바다 위 큰 다리(지나가는 차) */
export function OverArt({ o }: { o: Over }) {
  const { x, y, w } = o;
  if (o.kind === "rail") {
    return (
      <g>
        {Array.from({ length: Math.ceil(w / 170) }, (_, i) => (
          <rect key={i} x={x + 40 + i * 170} y={y + 24} width={16} height={56} fill="var(--metal)" {...line} />
        ))}
        <rect x={x} y={y} width={w} height={26} fill="var(--stone)" {...line} />
        <g>
          <animateTransform attributeName="transform" type="translate" values={`${-320} 0;${w + 40} 0`} dur="9s" repeatCount="indefinite" />
          <rect x={x} y={y - 26} width={280} height={30} rx={12} fill="var(--porcelain)" {...line} />
          <rect x={x} y={y - 12} width={280} height={6} fill="var(--tangerine)" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={x + 18 + i * 44} y={y - 22} width={28} height={9} rx={3} fill="var(--sky-deep)" />
          ))}
        </g>
      </g>
    );
  }
  const towers = [x + w * 0.28, x + w * 0.72];
  return (
    <g>
      {towers.map((t) => (
        <g key={t}>
          <rect x={t - 9} y={y - 130} width={18} height={150} rx={4} fill="var(--porcelain)" {...line} />
          {[-1, 1].map((s) =>
            [70, 150, 230].map((d) => <path key={`${s}${d}`} d={`M${t} ${y - 124} L${t + s * d} ${y}`} {...open} strokeWidth={1.6} />),
          )}
        </g>
      ))}
      <rect x={x} y={y} width={w} height={28} fill="var(--porcelain)" {...line} />
      <rect x={x} y={y + 22} width={w} height={6} fill="var(--sky-deep)" />
      <g>
        <animateTransform attributeName="transform" type="translate" values={`${w + 40} 0;-80 0`} dur="7s" repeatCount="indefinite" />
        <rect x={x} y={y + 4} width={36} height={14} rx={5} fill="var(--cherry)" {...line} strokeWidth={2} />
      </g>
    </g>
  );
}
