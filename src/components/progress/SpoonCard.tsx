import { SpoonArt } from "@/components/shelf/Spoon";
import { cardBase } from "@/components/ui";
import { PLACE_EVERY, why, type SpoonState } from "@/lib/progress";
import { GRADE_NAMES } from "@/lib/shelf/grade.ts";

/** 스푼 카드: 최근 배치 등급 · 이유 · 다음 배치까지 (5칸) */
export default function SpoonCard({ s }: { s: SpoonState }) {
  const last = s.placements.at(-1);
  const filled = PLACE_EVERY - s.left;
  return (
    <section className={`${cardBase} gap-3`} aria-label="스푼 등급">
      <div className="flex items-center gap-4">
        <span role="img" aria-label={last ? GRADE_NAMES[last.grade] : "배치 전"}>
          <SpoonArt grade={last?.grade ?? 0} muted={!last} className="h-24 w-8" />
        </span>
        <div className="flex flex-1 flex-col gap-1">
          <h2 className="label">스푼 등급{last ? ` · ${last.n}번째 배치` : ""}</h2>
          <p className="text-title font-bold">{last ? GRADE_NAMES[last.grade] : "배치 전"}</p>
          <p className="text-cap text-sub">{last ? why(last) : "채점까지 끝낸 세션 5판이 모이면 첫 배치를 받아요."}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-line pt-3">
        <ol className="flex flex-1 gap-1" aria-label={`다음 배치까지 ${PLACE_EVERY}판 중 ${filled}판`}>
          {Array.from({ length: PLACE_EVERY }, (_, i) => (
            <li key={i} className={`h-3 flex-1 rounded-full ${i < filled ? "bg-accent" : "bg-raised"}`} />
          ))}
        </ol>
        <span className="text-body font-bold">배치까지 {s.left}판</span>
      </div>
      <p className="text-cap text-sub">5판마다 그 5판 평균으로 다시 배치. 실버 62.5% · 골드 75% · 다이아 87.5% + 만점 1번 · 플래티넘 95% + 만점 3연속.</p>
    </section>
  );
}
