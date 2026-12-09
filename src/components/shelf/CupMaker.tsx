import type { CupArt, Handle, Pattern, Shape } from "@/lib/shelf/goalsMore.ts";

/**
 * 컵 11~50번째: 몸통 8 · 손잡이 6 · 무늬 21 · 색 조합으로 그린다 (조합은 컵마다 다름, 테스트가 검사).
 * Cup.tsx 와 같은 규칙: 100×100, 바닥선 y=95, 펜 선 · 그림 전용 색 토큰.
 */
const ln = { stroke: "var(--pen)", strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const c = (name: string) => `var(--${name})`;

interface Form {
  d: string;
  rim: [number, number, number, number];
  /** 손잡이가 붙는 오른쪽 x, 위 · 아래 y */
  grip: [number, number, number];
  box: [number, number, number, number];
  extra?: string;
}

const FORMS: Record<Shape, Form> = {
  mug: { d: "M30 40 L70 40 L68 92 Q68 95 64 95 L36 95 Q32 95 32 92 Z", rim: [50, 40, 20, 4], grip: [69, 50, 82], box: [30, 40, 70, 95] },
  barrel: { d: "M32 40 C 25 55, 25 78, 35 95 L65 95 C 75 78, 75 55, 68 40 Z", rim: [50, 40, 18, 3.5], grip: [72, 52, 80], box: [26, 40, 74, 95] },
  flare: { d: "M24 50 L76 50 C 70 66, 64 80, 60 95 L40 95 C 36 80, 30 66, 24 50 Z", rim: [50, 50, 26, 4.5], grip: [69, 58, 80], box: [24, 50, 76, 95] },
  bowl: { d: "M18 62 L82 62 C 80 80, 68 95, 50 95 C 32 95, 20 80, 18 62 Z", rim: [50, 62, 32, 5], grip: [79, 66, 80], box: [18, 62, 82, 95] },
  tall: { d: "M36 24 L64 24 L62 95 L38 95 Z", rim: [50, 24, 14, 3], grip: [63, 36, 72], box: [36, 24, 64, 95] },
  cone: { d: "M26 40 L74 40 L58 95 L42 95 Z", rim: [50, 40, 24, 4], grip: [68, 48, 70], box: [26, 40, 74, 95] },
  goblet: { d: "M28 30 L72 30 C 72 54, 62 64, 50 64 C 38 64, 28 54, 28 30 Z", rim: [50, 30, 22, 4], grip: [70, 36, 52], box: [28, 30, 72, 64], extra: "M47 63 L53 63 L53 89 L47 89 Z" },
  demi: { d: "M32 60 L68 60 C 68 80, 61 95, 50 95 C 39 95, 32 80, 32 60 Z", rim: [50, 60, 18, 3.5], grip: [66, 64, 80], box: [32, 60, 68, 95] },
};

function handlePath(h: Handle, [x, y1, y2]: Form["grip"]): string[] {
  const mid = (y1 + y2) / 2;
  const one = {
    ring: `M${x} ${y1} C ${x + 17} ${y1 - 1}, ${x + 17} ${y2 + 1}, ${x} ${y2}`,
    d: `M${x} ${y1} L${x + 10} ${y1} Q${x + 15} ${y1} ${x + 15} ${y1 + 5} L${x + 15} ${y2 - 5} Q${x + 15} ${y2} ${x + 10} ${y2} L${x} ${y2}`,
    square: `M${x} ${y1} H${x + 13} V${y2} H${x}`,
    ear: `M${x} ${mid - 7} C ${x + 10} ${mid - 8}, ${x + 10} ${mid + 6}, ${x - 1} ${mid + 5}`,
    double: `M${x} ${mid - 7} C ${x + 10} ${mid - 8}, ${x + 10} ${mid + 6}, ${x - 1} ${mid + 5}`,
    none: "",
  }[h];
  if (!one) return [];
  // 손잡이 두 개: 왼쪽에 거울처럼
  return h === "double" ? [one, one.replace(/(-?\d+(\.\d+)?) (-?\d+(\.\d+)?)/g, (_, a, __, b) => `${100 - +a} ${b}`).replace(/H(\d+)/g, (_, a) => `H${100 - +a}`)] : [one];
}

const heart = (x: number, y: number, r: number) => `M${x} ${y + r} C ${x - 2 * r} ${y - r / 2}, ${x - r} ${y - 2 * r}, ${x} ${y - r / 2} C ${x + r} ${y - 2 * r}, ${x + 2 * r} ${y - r / 2}, ${x} ${y + r} Z`;
const star = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${i ? "L" : "M"}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ") + " Z";

/** 무늬: 몸통 상자 안에 깔고 몸통 모양으로 자른다 */
function Motif({ p, box: [x0, y0, x1, y1], ink }: { p: Pattern; box: Form["box"]; ink: string }) {
  const w = x1 - x0;
  const h = y1 - y0;
  const grid = (step: number, f: (x: number, y: number, i: number, j: number) => React.ReactNode) => {
    const out: React.ReactNode[] = [];
    for (let j = 0, y = y0 + step / 2; y < y1 + step; y += step, j++) for (let i = 0, x = x0 - step / 2 + (j % 2 ? step / 2 : 0); x < x1 + step; x += step, i++) out.push(f(x, y, i, j));
    return out;
  };
  const fill = { fill: ink };
  switch (p) {
    case "dots": return <g {...fill}>{grid(9, (x, y, i, j) => <circle key={`${i}-${j}`} cx={x} cy={y + 4} r={2.2} />)}</g>;
    case "stripes": return <g {...fill}>{Array.from({ length: Math.ceil(h / 8) }, (_, i) => <rect key={i} x={x0} y={y0 + 6 + i * 8} width={w} height={3.4} />)}</g>;
    case "vstripes": return <g {...fill}>{Array.from({ length: Math.ceil(w / 8) + 1 }, (_, i) => <rect key={i} x={x0 + 2 + i * 8} y={y0} width={3.4} height={h} />)}</g>;
    case "band": return <g {...fill}><rect x={x0} y={y0 + h * 0.38} width={w} height={h * 0.22} /><rect x={x0} y={y0 + h * 0.28} width={w} height={1.6} /><rect x={x0} y={y0 + h * 0.66} width={w} height={1.6} /></g>;
    case "zigzag": return <g fill="none" stroke={ink} strokeWidth={3} strokeLinejoin="round">{[0.35, 0.65].map((t) => <path key={t} d={Array.from({ length: Math.ceil(w / 6) + 2 }, (_, i) => `${i ? "L" : "M"}${x0 - 6 + i * 6} ${y0 + h * t + (i % 2 ? 4 : -4)}`).join(" ")} />)}</g>;
    case "wave": return <g fill="none" stroke={ink} strokeWidth={2.6}>{[0.3, 0.55, 0.8].map((t) => <path key={t} d={`M${x0 - 4} ${y0 + h * t} ${Array.from({ length: Math.ceil(w / 12) + 1 }, (_, i) => `q 3 -4 6 0 t 6 0`).join(" ")}`} />)}</g>;
    case "hearts": return <g {...fill}>{grid(13, (x, y, i, j) => <path key={`${i}-${j}`} d={heart(x, y + 3, 2.6)} />)}</g>;
    case "stars": return <g {...fill}>{grid(13, (x, y, i, j) => <path key={`${i}-${j}`} d={star(x, y + 3, 3.4)} />)}</g>;
    case "checks": return <g {...fill} opacity={0.75}>{grid(6, (x, y, i, j) => ((i + j) % 2 ? <rect key={`${i}-${j}`} x={x - 3} y={y - 3} width={6} height={6} /> : null))}</g>;
    case "drips": return <g {...fill}><rect x={x0} y={y0} width={w} height={h * 0.2} />{[0.18, 0.4, 0.62, 0.84].map((t, i) => <path key={t} d={`M${x0 + w * t - 3} ${y0 + h * 0.18} L${x0 + w * t + 3} ${y0 + h * 0.18} L${x0 + w * t + 3} ${y0 + h * (0.32 + (i % 2) * 0.14)} A3 3 0 0 1 ${x0 + w * t - 3} ${y0 + h * (0.32 + (i % 2) * 0.14)} Z`} />)}</g>;
    case "leaves": return <g {...fill}>{grid(12, (x, y, i, j) => <ellipse key={`${i}-${j}`} cx={x} cy={y + 3} rx={2} ry={4.4} transform={`rotate(${(i + j) % 2 ? 35 : -35} ${x} ${y + 3})`} />)}</g>;
    case "moon": return <g {...fill}><path d={`M${x0 + w * 0.5} ${y0 + h * 0.22} a ${h * 0.24} ${h * 0.24} 0 1 0 ${h * 0.2} ${h * 0.42} a ${h * 0.19} ${h * 0.19} 0 1 1 ${-h * 0.2} ${-h * 0.42} Z`} />{[[0.25, 0.3], [0.78, 0.25], [0.3, 0.75], [0.74, 0.7]].map(([a, b]) => <path key={a} d={star(x0 + w * a, y0 + h * b, 2.4)} />)}</g>;
    case "bolt": return <path d={`M${x0 + w * 0.56} ${y0 + h * 0.15} L${x0 + w * 0.36} ${y0 + h * 0.55} L${x0 + w * 0.5} ${y0 + h * 0.55} L${x0 + w * 0.42} ${y0 + h * 0.88} L${x0 + w * 0.66} ${y0 + h * 0.44} L${x0 + w * 0.52} ${y0 + h * 0.44} Z`} {...fill} {...ln} strokeWidth={1.4} />;
    case "clover": return <g {...fill}>{[[0, -4], [4, 0], [0, 4], [-4, 0]].map(([dx, dy]) => <circle key={`${dx}${dy}`} cx={x0 + w / 2 + dx} cy={y0 + h * 0.5 + dy} r={4.2} />)}<path d={`M${x0 + w / 2} ${y0 + h * 0.5} q 3 9 7 11`} stroke={ink} strokeWidth={2} fill="none" /></g>;
    case "speckle": return <g {...fill}>{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={x0 + ((i * 37) % 97) / 97 * w} cy={y0 + ((i * 53) % 89) / 89 * h} r={i % 3 ? 0.9 : 1.5} />)}</g>;
    case "grid": return <g stroke={ink} strokeWidth={1.1} opacity={0.8}>{Array.from({ length: Math.ceil(w / 6) + 1 }, (_, i) => <line key={`v${i}`} x1={x0 + i * 6} y1={y0} x2={x0 + i * 6} y2={y1} />)}{Array.from({ length: Math.ceil(h / 6) + 1 }, (_, i) => <line key={`h${i}`} x1={x0} y1={y0 + i * 6} x2={x1} y2={y0 + i * 6} />)}</g>;
    case "diamond": return <g {...fill}>{grid(11, (x, y, i, j) => <path key={`${i}-${j}`} d={`M${x} ${y - 2} l4 5 l-4 5 l-4 -5 Z`} />)}</g>;
    case "bubbles": return <g fill="none" stroke={ink} strokeWidth={1.8}>{Array.from({ length: 11 }, (_, i) => <circle key={i} cx={x0 + ((i * 41) % 90) / 90 * w} cy={y0 + 4 + ((i * 29) % 70) / 70 * (h - 6)} r={1.6 + (i % 4)} />)}</g>;
    case "flowers": return <g>{grid(15, (x, y, i, j) => <g key={`${i}-${j}`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y} rx={1.8} ry={3.4} transform={`rotate(${a} ${x} ${y + 3}) translate(0 0)`} fill={ink} />)}<circle cx={x} cy={y + 3} r={1.6} fill="var(--butter)" /></g>)}</g>;
    case "rain": return <g stroke={ink} strokeWidth={2} strokeLinecap="round">{grid(8, (x, y, i, j) => <line key={`${i}-${j}`} x1={x} y1={y} x2={x - 2} y2={y + 4} />)}</g>;
    case "plain": return <rect x={x0} y={y1 - 9} width={w} height={2.4} fill={ink} />;
  }
}

export default function CupMaker({ art, uid }: { art: CupArt; uid: string }) {
  const f = FORMS[art.shape];
  const lift = art.saucer ? -5 : 0;
  const [cx, cy, rx, ry] = f.rim;
  const handles = handlePath(art.handle, f.grip);
  return (
    <g>
      <defs>
        <clipPath id={`${uid}b`}>
          <path d={f.d} />
        </clipPath>
      </defs>
      {art.saucer && <ellipse cx="50" cy="91" rx="38" ry="5.5" fill={c(art.body)} {...ln} />}
      {art.shape === "goblet" && <ellipse cx="50" cy="91" rx="15" ry="3.5" fill={c(art.body)} {...ln} />}
      <g transform={`translate(0 ${lift})`}>
        {handles.map((d) => (
          <g key={d} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={d} stroke="var(--pen)" strokeWidth={7.6} />
            <path d={d} stroke={c(art.body)} strokeWidth={3.6} />
          </g>
        ))}
        {f.extra && <path d={f.extra} fill={c(art.body)} {...ln} />}
        <path d={f.d} fill={c(art.body)} />
        <g clipPath={`url(#${uid}b)`}>
          <Motif p={art.pattern} box={f.box} ink={c(art.ink)} />
          {art.mark && (
            <text x={cx} y={f.box[1] + (f.box[3] - f.box[1]) * 0.62} textAnchor="middle" fontSize={art.mark.length > 2 ? 13 : 22} fontWeight={800} fontStyle="italic" fill={c(art.ink)} style={{ fontFamily: "var(--font-barlow-condensed)" }}>
              {art.mark}
            </text>
          )}
          <path d={`M${f.box[0] + 6} ${f.box[1] + 8} C ${f.box[0] + 4} ${f.box[1] + 20}, ${f.box[0] + 5} ${f.box[3] - 16}, ${f.box[0] + 9} ${f.box[3] - 8}`} stroke="var(--porcelain)" strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.7} />
        </g>
        <path d={f.d} fill="none" {...ln} />
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={c(art.body)} {...ln} />
        <ellipse cx={cx} cy={cy + 0.6} rx={rx - 3} ry={Math.max(1.2, ry - 1.6)} fill="var(--espresso)" opacity={0.85} />
      </g>
    </g>
  );
}
