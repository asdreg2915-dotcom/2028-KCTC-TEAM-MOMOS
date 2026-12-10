import { cardBase } from "@/components/ui";
import { levelOf, MAX_LEVEL } from "@/lib/progress";

/** 레벨 카드: 지금 레벨 · 다음 레벨까지 남은 판 (칸으로 보여 줌) · 진행 막대 */
export default function LevelCard({ count, name }: { count: number; name?: string }) {
  const lv = levelOf(count);
  const max = lv.level === MAX_LEVEL;
  // 한 레벨에 드는 판이 12판 이하면 한 칸 = 한 판, 넘으면 막대만
  const boxes = !max && lv.span <= 12;
  return (
    <section className={`${cardBase} gap-3`} aria-label="레벨">
      <div className="flex items-end justify-between gap-2">
        <div>
          <h2 className="label">{name ? `${name} 레벨` : "레벨"}</h2>
          <p className="flex items-baseline gap-1">
            <span className="num-x text-stat text-sub">LV</span>
            <span className="num-x text-hero">{lv.level}</span>
          </p>
        </div>
        <div className="pb-2 text-right">
          <p className="text-body font-bold">{max ? "만렙 달성" : `레벨 업까지 ${lv.left}판`}</p>
          <p className="text-cap text-sub">참여한 세션 {count} / 400</p>
        </div>
      </div>
      {boxes ? (
        <ol className="flex gap-1" aria-label={`다음 레벨까지 ${lv.span}판 중 ${lv.span - lv.left}판`}>
          {Array.from({ length: lv.span }, (_, i) => (
            <li key={i} className={`h-3 flex-1 rounded-full ${i < lv.span - lv.left ? "bg-accent" : "bg-raised"}`} />
          ))}
        </ol>
      ) : (
        <div className="h-3 overflow-hidden rounded-full bg-raised" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(lv.progress * 100)} aria-label="다음 레벨까지">
          <div className="h-full rounded-full bg-accent" style={{ width: `${lv.progress * 100}%` }} />
        </div>
      )}
      <p className="text-cap text-sub">세션을 끝까지 제출하면 한 판. 갈수록 한 레벨에 드는 판이 늘어요 (100레벨 = 400판).</p>
    </section>
  );
}
