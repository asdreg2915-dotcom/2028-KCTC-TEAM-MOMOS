/** 팀 순위 1 · 2 · 3등 숫자 위 왕관 (금 · 은 · 동). 그림 전용 토큰 */
const FILL = ["var(--spoon-gold)", "var(--spoon-silver)", "var(--spoon-bronze)"];

export default function Crown({ rank, className = "h-4 w-6" }: { rank: number; className?: string }) {
  const fill = FILL[rank - 1];
  if (!fill) return null;
  return (
    <svg viewBox="0 0 20 14" className={className} aria-hidden>
      <path d="M2 4.5 L6 8 L10 2 L14 8 L18 4.5 L16.5 12.5 L3.5 12.5 Z" fill={fill} stroke="var(--pen)" strokeWidth={1.3} strokeLinejoin="round" />
      <circle cx="2" cy="4" r="1.4" fill={fill} stroke="var(--pen)" strokeWidth={1} />
      <circle cx="10" cy="1.8" r="1.4" fill={fill} stroke="var(--pen)" strokeWidth={1} />
      <circle cx="18" cy="4" r="1.4" fill={fill} stroke="var(--pen)" strokeWidth={1} />
    </svg>
  );
}
