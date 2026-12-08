import { GRADE_NAMES } from "@/lib/shelf/grade.ts";
import type { Grade, GradeState } from "@/lib/shelf/types.ts";

/**
 * 스푼 5종: 색만이 아니라 손잡이 모양이 다르다.
 * 브론즈 곧은 손잡이 · 실버 꼬인 손잡이 · 골드 끝이 말린 소용돌이 · 다이아 끝에 깎은 보석 · 플래티넘 길고 가는 물방울 고리
 */
const FILL = ["var(--spoon-bronze)", "var(--spoon-silver)", "var(--spoon-gold)", "var(--spoon-diamond)", "var(--spoon-platinum)"];
const ln = { stroke: "var(--pen)", strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export function SpoonArt({ grade, className, muted }: { grade: Grade; className?: string; muted?: boolean }) {
  const f = FILL[grade];
  return (
    <svg viewBox="0 0 48 140" className={className} aria-hidden opacity={muted ? 0.45 : 1}>
      {/* 우묵한 머리 */}
      <ellipse cx="24" cy="28" rx="15" ry="22" fill={f} {...ln} />
      <ellipse cx="21" cy="24" rx="6" ry="11" fill="var(--porcelain)" opacity={0.45} />
      {grade === 0 && <path d="M21 49 L 19 126 Q 24 133, 29 126 L 27 49 Z" fill={f} {...ln} />}
      {grade === 1 && (
        <g>
          <path d="M21.5 49 L 20 124 Q 24 130, 28 124 L 26.5 49 Z" fill={f} {...ln} />
          <path d="M20.5 60 L 27 64 M20.3 72 L 27.2 76 M20.2 84 L 27.4 88 M20.1 96 L 27.6 100 M20 108 L 27.8 112" {...ln} strokeWidth={1.6} fill="none" />
        </g>
      )}
      {grade === 2 && (
        <g>
          <path d="M21.5 49 L 21 108 L 27 108 L 26.5 49 Z" fill={f} {...ln} />
          <path d="M24 106 C 10 110, 10 132, 25 132 C 37 132, 37 116, 27 116 C 20 116, 20 125, 26 125" fill="none" stroke={f} strokeWidth={6} strokeLinecap="round" />
          <path d="M24 106 C 10 110, 10 132, 25 132 C 37 132, 37 116, 27 116 C 20 116, 20 125, 26 125" fill="none" {...ln} strokeWidth={1.4} />
        </g>
      )}
      {grade === 3 && (
        <g>
          <path d="M22.5 49 L 22 104 L 26 104 L 25.5 49 Z" fill={f} {...ln} />
          <path d="M24 102 L 35 115 L 24 134 L 13 115 Z" fill={f} {...ln} />
          <path d="M13 115 L 35 115 M19 115 L 24 102 L 29 115 L 24 134 L 19 115" fill="none" {...ln} strokeWidth={1.3} />
        </g>
      )}
      {grade === 4 && (
        <g>
          <path d="M22.5 49 C 21.5 80, 20.5 100, 17 117 C 14.5 131, 33.5 131, 31 117 C 27.5 100, 26.5 80, 25.5 49 Z" fill={f} {...ln} />
          <circle cx="24" cy="120" r="3.4" fill="var(--ivory)" {...ln} strokeWidth={1.4} />
          <path d="M24 56 L 24 100" {...ln} strokeWidth={1} opacity={0.5} />
        </g>
      )}
    </svg>
  );
}

/** 캐릭터 옆 배지: 스푼 그림 + 이름. 집계 중 · 연결 전이면 흐리게 */
export function SpoonBadge({ state, demo }: { state: GradeState | null; demo?: boolean }) {
  const ranked = state?.status === "ranked";
  const grade = state?.grade ?? 0;
  const label = !state ? "판정 전" : state.status === "unlinked" ? "등급 계산 전" : ranked ? GRADE_NAMES[grade] : "집계 중";
  return (
    <div className="flex flex-col items-center gap-1" role="img" aria-label={`스푼 등급 ${label}${demo ? " (데모)" : ""}`}>
      <SpoonArt grade={grade} className="h-24 w-8" muted={!ranked} />
      <span className="text-cap font-bold">{label}</span>
      {state?.status === "collecting" && state.grade > 0 && <span className="text-cap text-sub">{GRADE_NAMES[grade]} 유지</span>}
    </div>
  );
}
