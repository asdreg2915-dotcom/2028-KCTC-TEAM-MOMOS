import type { BeanPack as Pack } from "@/lib/walk/beans";

/** 수채 띠 한 겹: 위아래 가장자리가 붓질처럼 물결치는 띠(y0 ~ y1) */
const wash = (y0: number, y1: number, k: number) =>
  `M10 ${y0 + 2}q12 ${-4 - k} 26 -1t26 1t26 -2t2 1V${y1}q-12 ${3 + k} -26 1t-26 -1t-26 2t-2 -1Z`;

/**
 * 모모스 원두 봉투(숍 상품 사진의 봉투를 귀여운 2D 로): 둥근 흰 스탠드 봉투 + 윗단 지퍼 줄 + 앞면 그림.
 * band = 가운데 수채 띠 세 겹 위에 'MOMOS COFFEE' · 이름 줄, havana = 봉투 전체 수채 + HAVANA + 흰 라벨, hills = 언덕(부산).
 * viewBox 0 0 100 130, 펜 선은 대기실 · 산책 그림과 같은 굵기
 */
export default function BeanPack({ pack, label, className }: { pack: Pack; label?: string; className?: string }) {
  const [a, b, c] = pack.band;
  const ink = pack.dark ? "var(--porcelain)" : "var(--pen)";
  const id = `pk-${a.replace(/\W/g, "")}-${pack.style}`;
  return (
    <svg viewBox="0 0 100 130" className={className} aria-hidden>
      <defs>
        <clipPath id={id}>
          <rect x={9} y={7} width={82} height={118} rx={9} />
        </clipPath>
      </defs>
      <ellipse cx={50} cy={126} rx={40} ry={4} fill="var(--pen)" opacity={0.12} />
      <rect x={9} y={7} width={82} height={118} rx={9} fill="var(--pack-bag)" />
      <g clipPath={`url(#${id})`}>
        {pack.style === "havana" ? (
          <>
            <rect x={0} y={0} width={100} height={130} fill="var(--porcelain)" />
            <path d="M8 34q20 -16 44 -6t44 -8V96H8Z" fill={a} opacity={0.9} />
            <path d="M8 84q14 -8 26 4t22 18t12 30H8Z" fill={b} opacity={0.85} />
            <path d="M70 44q16 2 24 -6V80q-10 6 -18 -2t-6 -32Z" fill={c} opacity={0.75} />
            <path d="M60 96q18 -6 34 4V130H52Z" fill={b} opacity={0.7} />
            <text x={50} y={34} textAnchor="middle" fontSize={4.4} letterSpacing={1.2} fill="var(--pen)">MOMOS</text>
            <text x={50} y={39.5} textAnchor="middle" fontSize={4.4} letterSpacing={1.2} fill="var(--pen)">COFFEE</text>
            <text x={50} y={58} textAnchor="middle" fontSize={11} fontWeight={900} letterSpacing={0.5} fill="var(--pen)">HAVANA</text>
            <rect x={20} y={70} width={60} height={34} rx={2} fill="var(--porcelain)" />
            {label && <text x={24} y={78} fontSize={4.6} fontWeight={800} fill="var(--pen)">{label}</text>}
            <path d="M24 85h48M24 91h40M24 97h44" stroke="var(--pen)" strokeWidth={1.2} opacity={0.3} />
          </>
        ) : pack.style === "hills" ? (
          <>
            <path d="M0 72q22 -14 40 -6t30 -4t30 2V130H0Z" fill={a} />
            <path d="M0 88q20 -16 46 -8t54 -4V130H0Z" fill={b} />
            <path d="M34 130q16 -44 40 -62q14 -8 26 2V130Z" fill={c} />
            <text x={18} y={92} fontSize={4.2} letterSpacing={1.2} fill={ink}>MOMOS</text>
            <text x={18} y={97.5} fontSize={4.2} letterSpacing={1.2} fill={ink}>COFFEE</text>
            {label && <text x={18} y={114} fontSize={5} fontWeight={800} fill={ink}>{label}</text>}
          </>
        ) : (
          <>
            <path d={wash(62, 82, 1)} fill={a} />
            <path d={wash(76, 96, 3)} fill={b} opacity={0.92} />
            <path d={wash(90, 110, 2)} fill={c} />
            <path d="M14 70h30M50 86h36M18 100h24" stroke="var(--porcelain)" strokeWidth={1.4} strokeLinecap="round" opacity={0.35} />
            <text x={18} y={72} fontSize={4.2} letterSpacing={1.2} fill={ink}>MOMOS</text>
            <text x={18} y={77.5} fontSize={4.2} letterSpacing={1.2} fill={ink}>COFFEE</text>
            {label && <text x={18} y={105} fontSize={5} fontWeight={800} fill={ink}>{label}</text>}
            <path d="M58 116h3M62 116h1M64 116h3M68 116h1M70 116h2M73 116h1M75 116h3" stroke="var(--pen)" strokeWidth={5} opacity={0.6} />
          </>
        )}
      </g>
      <path d="M14 20h72" stroke="var(--pen)" strokeWidth={1.2} opacity={0.25} strokeDasharray="2 2" />
      <rect x={9} y={7} width={82} height={118} rx={9} fill="none" stroke="var(--pen)" strokeWidth={2.6} />
      <path d="M20 12h22" stroke="var(--porcelain)" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
    </svg>
  );
}
