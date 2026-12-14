/**
 * 캐릭터 밑에 까는 탈것 그림(80 × 80 캐릭터 상자 좌표, 발 = 아래 76): 옆에서 본 자전거 · 킥보드.
 * face = 보는 쪽(1 오른쪽, -1 왼쪽), spin = 움직이는 중이면 바퀴가 돎. 색은 그림 토큰만
 */
export default function RideArt({ kind, face, spin }: { kind: "bike" | "board"; face: number; spin: boolean }) {
  const wheel = (cx: number, cy: number, r: number) => (
    <g key={cx}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--charcoal)" strokeWidth={3} />
      <g className={spin ? "wheel-spin" : undefined}>
        <circle cx={cx} cy={cy} r={r - 1.5} fill="none" stroke="none" />
        <path d={`M${cx - r + 2} ${cy}H${cx + r - 2}M${cx} ${cy - r + 2}V${cy + r - 2}`} stroke="var(--metal)" strokeWidth={1.5} />
      </g>
      <circle cx={cx} cy={cy} r={2} fill="var(--charcoal)" />
    </g>
  );
  return (
    <svg viewBox="0 0 80 80" className="absolute inset-0 size-20 overflow-visible" style={{ transform: face < 0 ? "scaleX(-1)" : undefined }} aria-hidden>
      {kind === "bike" ? (
        <g strokeLinecap="round" strokeLinejoin="round">
          {wheel(16, 66, 12)}
          {wheel(64, 66, 12)}
          <path d="M16 66 36 50H58L64 66M36 50 40 66H16M40 66 58 50" fill="none" stroke="var(--cherry)" strokeWidth={4} />
          <path d="M36 50 34 42M58 50 60 36" fill="none" stroke="var(--pen)" strokeWidth={3} />
          <path d="M28 41H40M56 36H66" fill="none" stroke="var(--pen)" strokeWidth={4} />
          <circle cx={40} cy={66} r={3.5} fill="var(--pen)" />
        </g>
      ) : (
        <g strokeLinecap="round">
          <path d="M60 70 64 34M58 34H70" fill="none" stroke="var(--pen)" strokeWidth={3.5} />
          <rect x={12} y={68} width={52} height={5} rx={2.5} fill="var(--teal)" stroke="var(--pen)" strokeWidth={1.5} />
          {wheel(18, 75, 4.5)}
          {wheel(60, 75, 4.5)}
        </g>
      )}
    </svg>
  );
}
