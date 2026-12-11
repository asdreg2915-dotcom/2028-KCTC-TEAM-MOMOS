import { line, open, PEN } from "@/components/shelf/MascotParts";
import type { Bldg } from "@/lib/walk/world";

/** 무늬(뒤 층 SVG에 한 번만 두고 앞 층에서도 id 로 씀) */
export function Defs() {
  const faint = { stroke: PEN, strokeWidth: 1.4, opacity: 0.28, fill: "none" };
  return (
    <defs>
      <pattern id="wp-brick" width="20" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 10 H20 M0 0 V5 M10 5 V10 M0 5 H20" {...faint} />
      </pattern>
      <pattern id="wp-metal" width="9" height="9" patternUnits="userSpaceOnUse">
        <path d="M4 0 V9" {...faint} />
      </pattern>
      <pattern id="wp-glass" width="10" height="16" patternUnits="userSpaceOnUse">
        <rect width="10" height="16" fill="var(--sky)" opacity={0.55} />
        <path d="M0 15 H10" stroke="var(--porcelain)" strokeWidth={2} opacity={0.8} />
      </pattern>
      <pattern id="wp-shutter" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 5 H6" {...faint} opacity={0.4} />
      </pattern>
      <pattern id="wp-stripe" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="8" height="16" fill="var(--porcelain)" />
      </pattern>
      <pattern id="wp-mural" width="72" height="60" patternUnits="userSpaceOnUse">
        <circle cx="16" cy="18" r="12" fill="var(--butter)" />
        <circle cx="52" cy="40" r="14" fill="var(--rose)" />
        <path d="M0 50 q18 -14 36 0 t36 0" fill="none" stroke="var(--sky-deep)" strokeWidth={5} />
        <path d="M40 6 l10 14 l-18 0 z" fill="var(--mint-glass)" />
      </pattern>
      <pattern id="wp-tile" width="14" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 10 q7 -8 14 0" {...faint} />
      </pattern>
    </defs>
  );
}

/** 앞면 윤곽(스타일마다 다름) */
function facade(b: Bldg): string {
  const top = b.y + b.d;
  const bot = top + b.tall;
  const { x, w } = b;
  switch (b.style) {
    case "gable": {
      const peak = Math.min(b.d * 0.9, w * 0.45);
      return `M${x} ${bot} L${x} ${top} L${x + w / 2} ${top - peak} L${x + w} ${top} L${x + w} ${bot} Z`;
    }
    case "arch":
      return `M${x} ${bot} L${x} ${top + 10} Q${x + w / 2} ${top - 40} ${x + w} ${top + 10} L${x + w} ${bot} Z`;
    case "curve":
      return `M${x} ${bot} C${x - 14} ${top + b.tall * 0.66}, ${x + 22} ${top + b.tall * 0.33}, ${x + 8} ${top} L${x + w - 8} ${top} C${x + w - 22} ${top + b.tall * 0.33}, ${x + w + 14} ${top + b.tall * 0.66}, ${x + w} ${bot} Z`;
    case "wave": {
      let d = `M${x} ${bot} L${x} ${top}`;
      for (let i = 0, n = Math.max(2, Math.round(w / 70)); i < n; i++) {
        const sx = x + (w / n) * i;
        d += ` Q${sx + w / n / 2} ${top + (i % 2 ? 14 : -22)} ${sx + w / n} ${top}`;
      }
      return `${d} L${x + w} ${bot} Z`;
    }
    default:
      return `M${x} ${top} H${x + w} V${bot} H${x} Z`;
  }
}

function Roof({ b }: { b: Bldg }) {
  const { x, y, w, d } = b;
  const top = y + d;
  if (b.style === "hip") {
    const m = Math.min(d / 2, w / 4);
    return (
      <g>
        <rect x={x - 6} y={y} width={w + 12} height={d + 6} rx={4} fill={b.roof} {...line} />
        <rect x={x - 6} y={y} width={w + 12} height={d + 6} rx={4} fill="url(#wp-tile)" />
        <path d={`M${x - 6} ${y} L${x + m} ${y + d / 2} H${x + w - m} L${x + w + 6} ${y} M${x - 6} ${top + 6} L${x + m} ${y + d / 2} M${x + w - m} ${y + d / 2} L${x + w + 6} ${top + 6}`} {...open} strokeWidth={2.2} />
      </g>
    );
  }
  const r = b.style === "curve" ? Math.min(d / 2, 30) : b.style === "wall" ? 2 : 6;
  const over = b.style === "gable" ? 6 : 0;
  return (
    <g>
      <rect x={x - over} y={y} width={w + over * 2} height={d} rx={r} fill={b.roof} {...line} />
      {b.style === "gable" && <rect x={x - over} y={y} width={w + over * 2} height={d} rx={r} fill="url(#wp-tile)" />}
      {b.style === "arch" && <rect x={x} y={y} width={w} height={d} rx={r} fill="url(#wp-metal)" />}
      {b.style === "gable" && <path d={`M${x + w / 2} ${y} V${top}`} {...open} strokeWidth={2.4} />}
      {b.style !== "wall" && b.style !== "gable" && <path d={`M${x + 10} ${y + 9} H${x + w - 10}`} {...open} stroke="var(--porcelain)" opacity={0.35} />}
    </g>
  );
}

function Top({ b }: { b: Bldg }) {
  const cx = b.x + b.w * 0.7;
  const cy = b.y + b.d * 0.45;
  switch (b.top) {
    case "tank":
      return (
        <g>
          <rect x={cx - 12} y={cy - 22} width={24} height={22} fill="var(--teal)" {...line} strokeWidth={2.4} />
          <ellipse cx={cx} cy={cy - 22} rx={12} ry={5} fill="var(--mint-glass)" {...line} strokeWidth={2.4} />
        </g>
      );
    case "antenna":
      return <path d={`M${cx} ${cy} V${cy - 40} M${cx - 10} ${cy - 32} H${cx + 10} M${cx - 7} ${cy - 24} H${cx + 7}`} {...open} strokeWidth={2.4} />;
    case "garden":
      return (
        <g>
          <rect x={b.x + 12} y={b.y + 10} width={b.w - 24} height={b.d - 20} rx={6} fill="var(--lawn)" />
          {[0.25, 0.5, 0.75].map((f) => <circle key={f} cx={b.x + b.w * f} cy={b.y + b.d / 2} r={8} fill="var(--leaf)" {...line} strokeWidth={2} />)}
        </g>
      );
    case "crown":
      return <path d={`M${b.x + b.w / 2 - 14} ${b.y + b.d / 2} L${b.x + b.w / 2} ${b.y - 50} L${b.x + b.w / 2 + 14} ${b.y + b.d / 2} Z`} fill="var(--metal-hi)" {...line} />;
    case "dome":
      return <path d={`M${b.x + b.w * 0.25} ${b.y + b.d * 0.8} A${b.w * 0.25} ${b.w * 0.2} 0 0 1 ${b.x + b.w * 0.75} ${b.y + b.d * 0.8} Z`} fill="var(--sky)" {...line} />;
    default:
      return null;
  }
}

/** 건물 하나: 지붕 → 앞면(무늬 · 창 · 차양 · 문 · 간판) → 지붕 위 소품 */
export default function BldgArt({ b }: { b: Bldg }) {
  const top = b.y + b.d;
  const bot = top + b.tall;
  const path = facade(b);
  const base = b.signAt === "base";
  const from = top + (b.sign && !base ? 50 : 16);
  const until = bot - (b.awning || base ? 84 : 36);
  const grid = b.win !== false && b.pat !== "glass" && b.style !== "wall";
  const rows = grid ? Math.max(0, Math.floor((until - from) / 30) + 1) : 0;
  const cols = grid ? Math.max(0, Math.floor((b.w - 28) / 30) + 1) : 0;
  const signW = b.sign ? Math.min(b.w - 12, b.sign.length * (/[가-힣]/.test(b.sign) ? 21 : 14) + 32) : 0;
  const signY = base ? bot - (b.awning ? 76 : 48) : top + 8;
  const door = b.style !== "wall" && b.tall >= 34;
  return (
    <g>
      <Roof b={b} />
      <path d={path} fill={b.wall} {...line} />
      {b.pat && <path d={path} fill={`url(#wp-${b.pat})`} />}
      {Array.from({ length: rows * cols }, (_, i) => (
        <rect key={i} x={b.x + 14 + (i % cols) * 30} y={from + Math.floor(i / cols) * 30} width={14} height={16} rx={3} fill="var(--sky-deep)" opacity={0.75} />
      ))}
      {b.awning && (
        <g>
          <rect x={b.x + 6} y={bot - 44} width={b.w - 12} height={16} fill={`var(--${b.awning})`} {...line} strokeWidth={2} />
          <rect x={b.x + 6} y={bot - 44} width={b.w - 12} height={16} fill="url(#wp-stripe)" opacity={0.8} />
        </g>
      )}
      {door &&
        (b.roll ? (
          <g>
            <rect x={b.x + b.w * 0.2} y={bot - Math.min(60, b.tall - 14)} width={b.w * 0.36} height={Math.min(60, b.tall - 14)} fill="var(--metal-hi)" {...line} strokeWidth={2.4} />
            <rect x={b.x + b.w * 0.2} y={bot - Math.min(60, b.tall - 14)} width={b.w * 0.36} height={Math.min(60, b.tall - 14)} fill="url(#wp-shutter)" />
          </g>
        ) : (
          <rect x={b.x + b.w / 2 - 12} y={bot - 28} width={24} height={28} rx={3} fill="var(--espresso)" {...line} strokeWidth={2} />
        ))}
      {b.sign && (
        <g>
          <rect x={b.x + b.w / 2 - signW / 2} y={signY} width={signW} height={34} rx={6} fill="var(--porcelain)" {...line} strokeWidth={2} />
          <text x={b.x + b.w / 2} y={signY + 24} textAnchor="middle" fontSize={20} fontWeight={800} fill={PEN}>
            {b.sign}
          </text>
        </g>
      )}
      <Top b={b} />
    </g>
  );
}
