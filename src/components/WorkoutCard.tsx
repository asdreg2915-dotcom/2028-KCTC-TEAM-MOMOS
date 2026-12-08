import { clock, limitMs } from "@/lib/rules";
import type { SetCount } from "@/lib/types";
import Icon from "./Icon";
import { TYPE } from "./ui";

/** "오늘의 훈련" 카드 (코칭 앱 관례): 종류 색 띠 · 종류 · 큰 이름 · 규격 · 둥근 시작 버튼 */
export default function WorkoutCard({ n, onStart }: { n: SetCount; onStart: () => void }) {
  const t = TYPE[n];
  return (
    <button type="button" onClick={onStart} className="flex items-stretch gap-4 rounded-card bg-surface p-4 text-left active:opacity-80">
      <span className={`w-1 shrink-0 rounded-full ${t.bg}`} aria-hidden />
      <span className="flex flex-1 flex-col gap-1">
        <span className={`text-cap font-bold ${t.text}`}>{t.name} 규격</span>
        <span className="num-x text-stat">{n}세트</span>
        <span className="text-cap text-sub">
          {n * 3}잔 · {clock(limitMs(n))} 카운트다운
        </span>
      </span>
      <span className={`flex size-14 shrink-0 items-center justify-center self-center rounded-full ${t.bg} text-on-accent`}>
        <Icon name="play" className="size-6" strokeWidth={2.4} />
      </span>
    </button>
  );
}
