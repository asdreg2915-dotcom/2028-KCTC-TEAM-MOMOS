import Link from "next/link";
import BeanList from "@/components/BeanList";
import Icon from "@/components/Icon";
import SetStrip from "@/components/SetStrip";
import { card } from "@/components/ui";
import { koDate } from "@/lib/calendar";
import { hardest } from "@/lib/stats";
import type { Session } from "@/lib/types";

/** 오답률이 높았던 세션 5개: 날짜 · 오답률 · 세트 띠 · 문제 원두(A · B · C). 누르면 그 기록으로 */
export default function HardSessions({ sessions }: { sessions: Session[] }) {
  const rows = hardest(sessions, 5);
  if (!rows.length) return null;
  return (
    <section className={card} aria-label="오답률이 높았던 세션">
      <div>
        <h2 className="label">오답률이 높았던 세션</h2>
        <p className="mt-1 text-cap text-sub">채점을 끝낸 세션 중 많이 틀린 순서예요. 누르면 답안지와 복기를 볼 수 있어요.</p>
      </div>
      <ol className="flex flex-col">
        {rows.map(({ session: s, wrong, rate }) => (
          <li key={s.id} className="border-t border-line first:border-0">
            <Link href={`/session/${s.id}`} className="flex flex-col gap-3 py-4 active:opacity-70">
              <span className="flex items-center gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-body font-bold">
                    {koDate(s.date)} <span className="whitespace-nowrap">· {s.setCount}세트</span>
                  </span>
                  <span className="block text-cap text-sub">
                    {wrong.length}세트 틀림 ({wrong.join(" · ")}번)
                  </span>
                </span>
                <span className="text-right">
                  <span className="num block text-title">{rate}%</span>
                  <span className="block text-cap text-sub">오답률</span>
                </span>
                <Icon name="next" className="size-5 shrink-0 text-sub" />
              </span>
              <SetStrip session={s} size="sm" />
              <div className="rounded-btn bg-raised p-3">
                <BeanList beans={s.beans} />
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
