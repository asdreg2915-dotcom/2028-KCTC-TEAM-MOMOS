import { line, open } from "@/components/shelf/MascotParts";
import type { Over } from "@/lib/walk/world";

/** 머리 위로 지나가는 것: 고가 철길(달리는 지하철) · 바다 위 큰 다리(지나가는 차) */
export default function OverArt({ o }: { o: Over }) {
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
  if (o.kind === "ropeway") {
    // 금강공원 케이블카: 늘어진 줄 위로 곤돌라가 오감
    return (
      <g>
        <path d={`M${x} ${y} Q${x + w / 2} ${y + 40} ${x + w} ${y}`} {...open} strokeWidth={2.4} />
        <g>
          <animateMotion dur="12s" repeatCount="indefinite" path={`M${x} ${y} Q${x + w / 2} ${y + 40} ${x + w} ${y}`} />
          <path d="M0 0 V14" {...open} strokeWidth={2} />
          <rect x={-18} y={14} width={36} height={28} rx={8} fill="var(--cherry)" {...line} />
          <rect x={-12} y={19} width={24} height={10} rx={3} fill="var(--sky)" />
        </g>
      </g>
    );
  }
  if (o.kind === "deck") {
    // 공중 보행 덱: 나무 바닥 + 난간 + 가는 기둥
    return (
      <g>
        {Array.from({ length: Math.ceil(w / 200) }, (_, i) => (
          <rect key={i} x={x + 60 + i * 200} y={y + 22} width={12} height={60} fill="var(--metal)" {...line} strokeWidth={2.4} />
        ))}
        <rect x={x} y={y} width={w} height={24} fill="var(--rattan)" {...line} />
        <path d={`M${x} ${y - 14} H${x + w}`} {...open} stroke="var(--metal)" strokeWidth={3} />
        {Array.from({ length: Math.ceil(w / 40) }, (_, i) => (
          <path key={i} d={`M${x + i * 40} ${y - 14} V${y}`} {...open} strokeWidth={2} />
        ))}
      </g>
    );
  }
  const car = (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`${w + 40} 0;-80 0`} dur="7s" repeatCount="indefinite" />
      <rect x={x} y={y + 4} width={36} height={14} rx={5} fill="var(--cherry)" {...line} strokeWidth={2} />
    </g>
  );
  if (o.kind === "suspension") {
    // 광안대교: 두 주탑 사이로 늘어진 주 케이블, 위아래 2층 도로
    const [a, b] = [x + w * 0.3, x + w * 0.7];
    return (
      <g>
        <path d={`M${x} ${y - 30} Q${(x + a) / 2} ${y - 50}, ${a} ${y - 120} Q${(a + b) / 2} ${y + 10}, ${b} ${y - 120} Q${(b + x + w) / 2} ${y - 50}, ${x + w} ${y - 30}`} {...open} strokeWidth={3} />
        {Array.from({ length: 24 }, (_, i) => {
          const hx = a + ((b - a) / 25) * (i + 1);
          const t = (hx - a) / (b - a);
          const cy = y - 120 + 130 * 4 * t * (1 - t) * 0.5;
          return <path key={i} d={`M${hx} ${cy} V${y}`} {...open} strokeWidth={1.4} />;
        })}
        {[a, b].map((t) => (
          <g key={t}>
            <rect x={t - 14} y={y - 130} width={10} height={160} fill="var(--porcelain)" {...line} strokeWidth={2.4} />
            <rect x={t + 4} y={y - 130} width={10} height={160} fill="var(--porcelain)" {...line} strokeWidth={2.4} />
            <rect x={t - 14} y={y - 100} width={28} height={8} fill="var(--porcelain)" {...line} strokeWidth={2} />
          </g>
        ))}
        <rect x={x} y={y} width={w} height={14} fill="var(--porcelain)" {...line} />
        <rect x={x} y={y + 16} width={w} height={14} fill="var(--stone)" {...line} />
        {car}
      </g>
    );
  }
  // 부산항대교: ㅅ자 주탑에서 부채꼴로 뻗은 사장 케이블
  const towers = [x + w * 0.28, x + w * 0.72];
  return (
    <g>
      {towers.map((t) => (
        <g key={t}>
          <path d={`M${t - 26} ${y + 20} L${t} ${y - 110} L${t + 26} ${y + 20}`} {...open} stroke="var(--porcelain)" strokeWidth={12} />
          <path d={`M${t - 26} ${y + 20} L${t} ${y - 110} L${t + 26} ${y + 20}`} {...open} strokeWidth={2.4} />
          <path d={`M${t} ${y - 110} V${y - 140}`} {...open} stroke="var(--porcelain)" strokeWidth={8} />
          {[-1, 1].map((s) =>
            [70, 150, 230].map((d) => <path key={`${s}${d}`} d={`M${t} ${y - 104} L${t + s * d} ${y}`} {...open} strokeWidth={1.6} />),
          )}
        </g>
      ))}
      <rect x={x} y={y} width={w} height={28} fill="var(--porcelain)" {...line} />
      <rect x={x} y={y + 22} width={w} height={6} fill="var(--sky-deep)" />
      {car}
    </g>
  );
}
