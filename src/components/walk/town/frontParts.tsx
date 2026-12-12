/** 평면 지도 건물(정면 그림) 조각: 창 줄 · 차양 · 간판 · 첨탑 · 굴뚝 · 깃발 등. 좌표는 그림 단위, 펜 선은 같은 굵기 */
export const pen = { stroke: "var(--pen)", strokeWidth: 2.4, strokeLinejoin: "round" as const };
const thin = { stroke: "var(--pen)", strokeWidth: 1.6, strokeLinejoin: "round" as const };

export type Box = { x: number; y: number; w: number; h: number };

/** 층마다 창 한 줄씩(아래 skip 층은 비움). tall = 세로로 긴 창, glass = 밝은 유리 */
export function WindowRows({ f, rows, skip = 0, colW, tall, glass, gap = 0 }: { f: Box; rows: number; skip?: number; colW: number; tall?: boolean; glass?: boolean; gap?: number }) {
  const cols = Math.max(1, Math.min(12, Math.floor((f.w - 8) / colW)));
  const fh = f.h / rows;
  const d: string[] = [];
  for (let r = skip; r < rows; r++) {
    const y = f.y + f.h - (r + 1) * fh;
    for (let c = 0; c < cols; c++) {
      if (gap && c === Math.floor(cols / 2)) continue;
      const cw = (f.w - 8) / cols;
      const x = f.x + 4 + c * cw + cw * 0.22;
      const w = cw * 0.56;
      const h = fh * (tall ? 0.62 : 0.46);
      d.push(`M${x} ${y + fh * 0.22}h${w}v${h}h${-w}Z`);
    }
  }
  return <path d={d.join("")} fill={glass ? "var(--sky)" : "var(--sky-deep)"} {...thin} />;
}

/** 층마다 가로 띠(아파트 발코니) */
export function Bands({ f, rows }: { f: Box; rows: number }) {
  const fh = f.h / rows;
  const d = Array.from({ length: rows - 1 }, (_, r) => `M${f.x} ${f.y + f.h - (r + 1) * fh}h${f.w}`).join("");
  return <path d={d} fill="none" {...thin} opacity={0.55} />;
}

/** 문(가운데 또는 cx), 아치면 위가 둥긂 */
export function Door({ cx, base, w = 16, h = 26, arch, fill = "var(--espresso)" }: { cx: number; base: number; w?: number; h?: number; arch?: boolean; fill?: string }) {
  const x = cx - w / 2;
  const d = arch ? `M${x} ${base}v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}Z` : `M${x} ${base}v${-h}h${w}v${h}Z`;
  return <path d={d} fill={fill} {...thin} />;
}

/** 줄무늬 차양 + 간판 */
export function Awning({ f, color, text }: { f: Box; color: string; text?: string }) {
  const y = f.y + f.h - 30;
  const n = Math.max(2, Math.round(f.w / 14));
  const sw = (f.w + 6) / n;
  return (
    <g>
      <rect x={f.x + 3} y={y + 10} width={f.w - 6} height={20} fill="var(--sky)" {...thin} />
      <path d={`M${f.x - 3} ${y - 2}h${f.w + 6}v10${Array.from({ length: n }, () => `a${sw / 2} ${sw / 3} 0 0 1 ${-sw} 0`).join("")}Z`} fill={color} {...thin} />
      <path d={`M${f.x - 3} ${y - 2}h${f.w + 6}v10h${-f.w - 6}Z`} fill="url(#wp-stripe)" opacity={0.5} />
      {text && f.w > 44 && (
        <g>
          <rect x={f.x + f.w / 2 - Math.min(f.w - 10, text.length * 12 + 14) / 2} y={y - 24} width={Math.min(f.w - 10, text.length * 12 + 14)} height={18} rx={4} fill="var(--porcelain)" {...thin} />
          <text x={f.x + f.w / 2} y={y - 11} textAnchor="middle" fontSize={12} fontWeight={800} fill="var(--pen)">
            {text}
          </text>
        </g>
      )}
    </g>
  );
}

/** 가게 간판(실제 가게 이름): 지붕 위에 뜬 팻말. 글자 길이에 맞춰 넓어짐, 모모스는 코랄 */
export function Signboard({ cx, y, text, momos }: { cx: number; y: number; text: string; momos?: boolean }) {
  const t = text.length > 12 ? `${text.slice(0, 11)}…` : text;
  const w = [...t].reduce((a, c) => a + (/[가-힣]/.test(c) ? 14 : 8.5), 18);
  return (
    <g>
      <path d={`M${cx - w / 4} ${y + 22}v8M${cx + w / 4} ${y + 22}v8`} {...pen} />
      <rect x={cx - w / 2} y={y} width={w} height={24} rx={6} fill={momos ? "var(--alt)" : "var(--porcelain)"} {...pen} />
      <text x={cx} y={y + 17} textAnchor="middle" fontSize={14} fontWeight={800} fill={momos ? "var(--porcelain)" : "var(--pen)"}>
        {t}
      </text>
    </g>
  );
}

/** 교회 첨탑(벽 위 가운데에 탑 + 뾰족 지붕 + 십자가) */
export function Steeple({ cx, top }: { cx: number; top: number }) {
  return (
    <g>
      <rect x={cx - 9} y={top - 34} width={18} height={34} fill="var(--porcelain)" {...pen} />
      <path d={`M${cx - 13} ${top - 34}L${cx} ${top - 62}L${cx + 13} ${top - 34}Z`} fill="var(--navy)" {...pen} />
      <path d={`M${cx} ${top - 62}v-16M${cx - 6} ${top - 72}h12`} fill="none" {...pen} strokeWidth={3} />
      <circle cx={cx} cy={top - 20} r={4} fill="var(--lemon)" {...thin} />
    </g>
  );
}

/** 공장 톱니 지붕(앞에서 보이는 윗변) + 줄무늬 굴뚝 */
export function Sawtooth({ f, roofTop }: { f: Box; roofTop: number }) {
  const n = Math.max(2, Math.round(f.w / 30));
  const sw = f.w / n;
  const d = Array.from({ length: n }, (_, i) => `L${f.x + i * sw} ${f.y - 14}L${f.x + (i + 1) * sw} ${f.y}`).join("");
  const cx = f.x + f.w - Math.min(26, f.w * 0.2);
  return (
    <g>
      <path d={`M${f.x} ${f.y}${d}Z`} fill="var(--sky-deep)" {...pen} />
      <path d={`M${f.x} ${f.y}${d}Z`} fill="url(#wp-metal)" />
      <rect x={cx - 6} y={roofTop - 40} width={12} height={f.y - roofTop + 40} fill="var(--porcelain)" {...pen} />
      <path d={`M${cx - 6} ${roofTop - 30}h12M${cx - 6} ${roofTop - 18}h12`} {...pen} stroke="var(--alt)" strokeWidth={5} />
      <rect x={cx - 6} y={roofTop - 40} width={12} height={f.y - roofTop + 40} fill="none" {...pen} />
    </g>
  );
}

/** 절 지붕(끝이 들린 기와 처마) */
export function TempleEave({ f }: { f: Box }) {
  const o = Math.min(14, f.w * 0.12);
  return <path d={`M${f.x - o} ${f.y + 4}q${o / 2} -4 ${o} -12h${f.w}q${o / 2} 8 ${o} 12q-${f.w / 2 + o} -10 -${f.w + 2 * o} 0Z`} fill="var(--charcoal)" {...pen} />;
}

/** 지붕 위 깃발 + 시계(학교 · 공공) */
export function Civic({ cx, top, wide }: { cx: number; top: number; wide: boolean }) {
  return (
    <g>
      {wide && <circle cx={cx} cy={top + 16} r={9} fill="var(--porcelain)" {...thin} />}
      {wide && <path d={`M${cx} ${top + 16}v-5M${cx} ${top + 16}h4`} fill="none" {...thin} />}
      <path d={`M${cx + 30} ${top}v-38`} fill="none" {...pen} />
      <path d={`M${cx + 30} ${top - 38}h18l-4 6l4 6h-18Z`} fill="var(--alt)" {...thin} />
    </g>
  );
}

/** 옥상 물탱크 · 계단실(아파트 · 빌라) */
export function RoofBox({ cx, y, tank }: { cx: number; y: number; tank?: boolean }) {
  return tank ? (
    <g>
      <rect x={cx - 9} y={y - 16} width={18} height={16} rx={4} fill="var(--sky)" {...pen} strokeWidth={1.8} />
      <ellipse cx={cx} cy={y - 16} rx={9} ry={3} fill="var(--porcelain)" {...pen} strokeWidth={1.6} />
    </g>
  ) : (
    <rect x={cx - 14} y={y - 14} width={28} height={14} fill="var(--stone)" {...pen} />
  );
}
