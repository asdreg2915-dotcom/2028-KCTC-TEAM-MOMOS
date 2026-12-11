import { line, open, PEN } from "@/components/shelf/MascotParts";
import type { Prop } from "@/lib/walk/world";

const COLORS = ["cherry", "sky-deep", "butter", "porcelain", "teal", "tangerine"];

/** 길거리 소품: 지나가는 차 · 버스, 정류장, 자판기, 시장 좌판, 등대, 누리마루 같은 둥근 정자, 쓰레기통 */
export default function StreetProp({ p }: { p: Prop }) {
  const { x, y } = p;
  const seed = Math.abs(Math.round(x * 7 + y * 3));
  switch (p.kind) {
    case "car":
    case "bus": {
      const bus = p.kind === "bus";
      const len = bus ? 120 : 64;
      const right = seed % 2 === 0;
      const dur = `${(bus ? 14 : 8) + (seed % 5)}s`;
      const color = bus ? "var(--teal)" : `var(--${COLORS[seed % COLORS.length]})`;
      return (
        <g>
          <animateTransform attributeName="transform" type="translate" values={right ? "-320 0;320 0" : "320 0;-320 0"} dur={dur} repeatCount="indefinite" />
          <rect x={x - len / 2} y={y - 30} width={len} height={28} rx={10} fill={color} {...line} />
          <rect x={x - len / 2 + 8} y={y - 26} width={len - 16} height={10} rx={4} fill="var(--sky)" {...line} strokeWidth={1.6} />
          <circle cx={x - len / 2 + 14} cy={y - 2} r={6} fill={PEN} />
          <circle cx={x + len / 2 - 14} cy={y - 2} r={6} fill={PEN} />
        </g>
      );
    }
    case "busstop":
      return (
        <g>
          <path d={`M${x - 30} ${y} V${y - 56} M${x + 30} ${y} V${y - 56}`} {...open} stroke="var(--charcoal)" strokeWidth={4} />
          <rect x={x - 36} y={y - 64} width={72} height={12} rx={4} fill="var(--sky-deep)" {...line} />
          <rect x={x - 26} y={y - 22} width={52} height={8} rx={3} fill="var(--rattan)" {...line} strokeWidth={2} />
          <circle cx={x + 40} cy={y - 60} r={9} fill="var(--porcelain)" {...line} strokeWidth={2} />
        </g>
      );
    case "vending":
      return (
        <g>
          <rect x={x - 14} y={y - 52} width={28} height={50} rx={4} fill="var(--cherry)" {...line} />
          <rect x={x - 9} y={y - 46} width={18} height={20} rx={2} fill="var(--porcelain)" />
          {[0, 1, 2].map((i) => <circle key={i} cx={x - 5 + i * 5} cy={y - 36} r={2} fill={`var(--${COLORS[i]})`} />)}
        </g>
      );
    case "trash":
      return <rect x={x - 10} y={y - 26} width={20} height={24} rx={4} fill="var(--forest)" {...line} strokeWidth={2.4} />;
    case "stall":
      return (
        <g>
          <rect x={x - 36} y={y - 30} width={72} height={20} fill="var(--rattan)" {...line} />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={x - 26 + i * 17} cy={y - 34} r={6} fill={`var(--${COLORS[(seed + i) % COLORS.length]})`} {...line} strokeWidth={1.6} />)}
          <path d={`M${x - 32} ${y - 10} V${y} M${x + 32} ${y - 10} V${y}`} {...open} strokeWidth={3} />
          <path d={`M${x - 40} ${y - 70} H${x + 40} L${x + 34} ${y - 54} H${x - 34} Z`} fill={`var(--${COLORS[seed % 3]})`} {...line} />
          <path d={`M${x - 36} ${y - 54} V${y - 30} M${x + 36} ${y - 54} V${y - 30}`} {...open} strokeWidth={2} />
        </g>
      );
    case "lighthouse":
      return (
        <g>
          <path d={`M${x - 16} ${y} L${x - 10} ${y - 90} H${x + 10} L${x + 16} ${y} Z`} fill="var(--porcelain)" {...line} />
          <path d={`M${x - 14} ${y - 30} H${x + 14} M${x - 12} ${y - 60} H${x + 12}`} {...open} stroke="var(--cherry)" strokeWidth={8} />
          <rect x={x - 10} y={y - 108} width={20} height={18} rx={4} fill="var(--butter)" {...line}>
            <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
          </rect>
          <path d={`M${x - 14} ${y - 108} Q${x} ${y - 124} ${x + 14} ${y - 108}`} fill="var(--cherry)" {...line} />
        </g>
      );
    case "pavilion":
      // 누리마루처럼 둥근 지붕을 얹은 낮은 건물
      return (
        <g>
          <rect x={x - 70} y={y - 40} width={140} height={40} rx={6} fill="var(--sky)" {...line} />
          <path d={`M${x - 66} ${y - 20} H${x + 66}`} {...open} stroke="var(--porcelain)" strokeWidth={2} />
          <path d={`M${x - 86} ${y - 40} Q${x} ${y - 110} ${x + 86} ${y - 40} Z`} fill="var(--porcelain)" {...line} />
          <path d={`M${x - 50} ${y - 56} Q${x} ${y - 92} ${x + 50} ${y - 56}`} {...open} strokeWidth={1.6} />
        </g>
      );
    default:
      return null;
  }
}
