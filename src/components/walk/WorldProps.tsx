import { line, open, PEN } from "@/components/shelf/MascotParts";
import type { Prop } from "@/lib/walk/world";
import StreetProp from "./StreetProps";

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
    case "silo":
      return (
        <g>
          <rect x={x - 26} y={y - 150} width={52} height={150} fill="var(--metal-hi)" {...line} />
          <rect x={x - 26} y={y - 150} width={52} height={150} fill="url(#wp-metal)" />
          <ellipse cx={x} cy={y - 150} rx={26} ry={10} fill="var(--porcelain)" {...line} />
          <path d={`M${x - 26} ${y - 100} H${x + 26} M${x - 26} ${y - 50} H${x + 26}`} {...open} strokeWidth={2} />
        </g>
      );
    case "bollard":
      return <path d={`M${x - 7} ${y} V${y - 14} Q${x} ${y - 24} ${x + 7} ${y - 14} V${y} Z`} fill="var(--charcoal)" {...line} strokeWidth={2.4} />;
    case "ship":
      // 수리 중인 배(받침 위에 올라앉음)
      return (
        <g>
          <path d={`M${x - 90} ${y - 50} L${x + 70} ${y - 50} L${x + 96} ${y - 70} L${x + 80} ${y - 10} L${x - 80} ${y - 10} Z`} fill="var(--navy)" {...line} />
          <path d={`M${x - 84} ${y - 30} H${x + 84}`} {...open} stroke="var(--cherry)" strokeWidth={6} />
          <rect x={x - 60} y={y - 86} width={60} height={36} rx={4} fill="var(--porcelain)" {...line} />
          <rect x={x - 30} y={y - 112} width={16} height={26} fill="var(--tangerine)" {...line} strokeWidth={2.4} />
          <path d={`M${x - 70} ${y - 10} V${y} M${x} ${y - 10} V${y} M${x + 60} ${y - 10} V${y}`} {...open} strokeWidth={5} stroke="var(--brass-deep)" />
        </g>
      );
    case "yacht":
      return (
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="2.6s" repeatCount="indefinite" />
          <path d={`M${x - 34} ${y - 8} H${x + 34} L${x + 24} ${y + 6} H${x - 24} Z`} fill="var(--porcelain)" {...line} />
          <path d={`M${x} ${y - 8} V${y - 70} L${x + 30} ${y - 14} Z`} fill="var(--porcelain)" {...line} strokeWidth={2.4} />
        </g>
      );
    case "pergola":
      return (
        <g>
          <path d={`M${x - 36} ${y} V${y - 56} M${x + 36} ${y} V${y - 56}`} {...open} stroke="var(--rattan-deep)" strokeWidth={6} />
          <rect x={x - 46} y={y - 66} width={92} height={12} fill="var(--rattan)" {...line} />
          <path d={`M${x - 30} ${y - 66} V${y - 54} M${x - 10} ${y - 66} V${y - 54} M${x + 10} ${y - 66} V${y - 54} M${x + 30} ${y - 66} V${y - 54}`} {...open} strokeWidth={2} />
        </g>
      );
    case "platform":
      // 평상: 낮고 넓은 나무 마루
      return (
        <g>
          <rect x={x - 32} y={y - 30} width={64} height={22} rx={3} fill="var(--rattan)" {...line} />
          <path d={`M${x - 32} ${y - 22} H${x + 32} M${x - 32} ${y - 15} H${x + 32}`} {...open} strokeWidth={1.4} opacity={0.5} />
          <rect x={x - 32} y={y - 8} width={64} height={8} fill="var(--rattan-deep)" {...line} strokeWidth={2.4} />
        </g>
      );
    case "table":
      return (
        <g>
          <rect x={x - 22} y={y - 30} width={44} height={16} rx={4} fill="var(--rattan)" {...line} />
          <path d={`M${x - 30} ${y - 6} H${x - 14} M${x + 14} ${y - 6} H${x + 30} M${x} ${y - 14} V${y}`} {...open} strokeWidth={4} stroke="var(--rattan-deep)" />
        </g>
      );
    case "sculpture":
      return (
        <g>
          <rect x={x - 12} y={y - 14} width={24} height={14} fill="var(--stone)" {...line} strokeWidth={2.4} />
          <path d={`M${x - 8} ${y - 14} C ${x - 20} ${y - 40}, ${x + 18} ${y - 46}, ${x + 4} ${y - 64} C ${x + 18} ${y - 50}, ${x + 14} ${y - 26}, ${x + 8} ${y - 14} Z`} fill="var(--brass)" {...line} />
        </g>
      );
    case "reeds":
      return (
        <g>
          {[-12, -4, 4, 12].map((dx, i) => (
            <path key={dx} d={`M${x + dx} ${y} Q${x + dx - 4} ${y - 24} ${x + dx + (i % 2 ? 6 : -6)} ${y - 40}`} {...open} stroke="var(--sage)" strokeWidth={3} />
          ))}
          <ellipse cx={x + 6} cy={y - 40} rx={3} ry={7} fill="var(--rattan-deep)" />
        </g>
      );
    case "fountain":
      return (
        <g>
          <ellipse cx={x} cy={y - 12} rx={40} ry={18} fill="var(--stone)" {...line} />
          <ellipse cx={x} cy={y - 14} rx={30} ry={11} fill="var(--sky)" />
          <path d={`M${x} ${y - 16} C ${x - 4} ${y - 50}, ${x - 20} ${y - 40}, ${x - 24} ${y - 22} M${x} ${y - 16} C ${x + 4} ${y - 50}, ${x + 20} ${y - 40}, ${x + 24} ${y - 22}`} {...open} stroke="var(--sky-deep)" strokeWidth={3}>
            <animate attributeName="opacity" values="1;0.4;1" dur="1.6s" repeatCount="indefinite" />
          </path>
        </g>
      );
    case "gym":
      // 공원 운동기구(허리 돌리기 원판)
      return (
        <g>
          <path d={`M${x - 14} ${y} V${y - 50} M${x + 14} ${y} V${y - 50} M${x - 14} ${y - 46} H${x + 14}`} {...open} stroke="var(--sky-deep)" strokeWidth={5} />
          <ellipse cx={x} cy={y - 6} rx={16} ry={6} fill="var(--tangerine)" {...line} strokeWidth={2.4} />
        </g>
      );
    case "heron":
      return (
        <g>
          <path d={`M${x - 3} ${y} V${y - 18} M${x + 3} ${y} V${y - 18}`} {...open} strokeWidth={2} />
          <ellipse cx={x} cy={y - 26} rx={14} ry={9} fill="var(--porcelain)" {...line} strokeWidth={2.4} />
          <path d={`M${x + 8} ${y - 30} C ${x + 14} ${y - 44}, ${x + 4} ${y - 50}, ${x + 12} ${y - 56}`} {...open} stroke="var(--porcelain)" strokeWidth={5} />
          <path d={`M${x + 12} ${y - 56} l 12 2`} {...open} stroke="var(--butter-deep)" strokeWidth={3} />
        </g>
      );
    case "duck":
      return (
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;10 -2;0 0" dur="5s" repeatCount="indefinite" />
          <ellipse cx={x} cy={y - 8} rx={14} ry={8} fill="var(--rattan-deep)" {...line} strokeWidth={2.2} />
          <circle cx={x + 10} cy={y - 18} r={6} fill="var(--forest)" {...line} strokeWidth={2.2} />
          <path d={`M${x + 16} ${y - 18} l 6 1`} {...open} stroke="var(--butter-deep)" strokeWidth={3} />
        </g>
      );
    case "cat":
      // 본점 마당 고양이
      return (
        <g>
          <ellipse cx={x} cy={y - 8} rx={13} ry={8} fill="var(--tangerine)" {...line} strokeWidth={2.2} />
          <circle cx={x - 12} cy={y - 16} r={7} fill="var(--tangerine)" {...line} strokeWidth={2.2} />
          <path d={`M${x - 17} ${y - 21} l 2 -7 l 4 5 M${x - 11} ${y - 22} l 3 -7 l 3 6 M${x + 12} ${y - 8} q 10 -4 6 -14`} {...open} strokeWidth={2.2} />
        </g>
      );
    case "fence":
      return (
        <g>
          <path d={`M${x - 60} ${y - 22} H${x + 60} M${x - 60} ${y - 10} H${x + 60}`} {...open} stroke="var(--metal)" strokeWidth={3} />
          {[-60, -30, 0, 30, 60].map((d) => <path key={d} d={`M${x + d} ${y} V${y - 26}`} {...open} strokeWidth={2.4} />)}
        </g>
      );
    default:
      return <StreetProp p={p} />;
  }
}
