import { fmtSec, place } from "@/lib/rules";
import type { Session } from "@/lib/types";
import { circled } from "./ui";

/** 채점이 끝난 기록을 2027 KCTC 같은 세트 수 라운드에 넣어 본 자리 (Rams 목록) */
export default function Placement({ session, correct }: { session: Session; correct: number }) {
  const rows = place(session.setCount, correct, session.timeMs);
  return (
    <section className="panel flex flex-col gap-4 bg-paper px-5 py-6">
      <header>
        <h2 className="text-title font-bold">If KCTC 2027</h2>
        <div className="my-2 h-px w-6 bg-ink" />
        <p className="text-body">
          {session.timeMs === null
            ? "시간 기록이 없어 같은 개수 중 가장 느린 자리로 봤어요."
            : `${correct}/${session.setCount} · ${fmtSec(Math.floor(session.timeMs / 1000))}로 2027년 대회에 나갔다면`}
        </p>
      </header>
      <ol className="flex flex-col gap-3">
        {rows.map((r, i) => (
          <li key={r.round.key} className="flex items-start gap-3">
            <span className="text-body leading-6">{circled(i + 1)}</span>
            <div className="flex-1 border-b border-line pb-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-body font-bold leading-6">{r.round.name}</span>
                <span className="text-lead font-bold tabular-nums">
                  {r.rank}
                  <span className="text-body font-medium text-muted">위 · {r.field}명</span>
                </span>
              </div>
              <div className="flex justify-between gap-2 font-mono text-cap text-muted">
                <span>
                  {r.cut ? `${r.round.next} 진출 컷 ${r.cut.correct}/${r.round.sets} · ${fmtSec(r.cut.sec)}` : "우승 8/8 · 2:54"}
                </span>
                {r.round.advance > 0 && (
                  <span className={r.advances ? "text-ok" : "text-bad"}>{r.advances ? "진출" : "탈락"}</span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
