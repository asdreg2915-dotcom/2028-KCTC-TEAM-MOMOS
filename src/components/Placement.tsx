import { fmtSec, place } from "@/lib/rules";
import type { Session } from "@/lib/types";
import { card } from "./ui";

/** 채점이 끝난 기록을 2027 KCTC 같은 세트 수 라운드에 넣어 본 자리 */
export default function Placement({ session, correct }: { session: Session; correct: number }) {
  const rows = place(session.setCount, correct, session.timeMs);
  return (
    <section className={card}>
      <div>
        <h2 className="label">KCTC 2027 기준</h2>
        <p className="mt-1 text-body text-sub">
          {session.timeMs === null
            ? "시간을 입력하지 않아 같은 개수 중 가장 느린 자리로 계산했어요."
            : `${correct}/${session.setCount} · ${fmtSec(Math.floor(session.timeMs / 1000))}로 그 대회에 나갔다면`}
        </p>
      </div>
      <ul className="flex flex-col">
        {rows.map((r) => (
          <li key={r.round.key} className="flex items-center gap-3 border-t border-line py-3 first:border-0 first:pt-0">
            <div className="flex-1">
              <div className="text-body font-semibold">{r.round.name}</div>
              <div className="text-cap text-sub">
                {r.cut ? `${r.round.next} 컷 ${r.cut.correct}/${r.round.sets} · ${fmtSec(r.cut.sec)}` : "우승 8/8 · 2:54"}
              </div>
            </div>
            <div className="text-right">
              <span className="num text-stat">{r.rank}</span>
              <span className="text-body text-sub">위 / {r.field}</span>
            </div>
            {r.round.advance === 0 ? (
              <span className="w-14" aria-hidden />
            ) : (
              <span
                className={`flex w-14 items-center justify-center gap-1 rounded-full py-1 text-cap font-bold ${r.advances ? "bg-ok text-on-accent" : "bg-raised text-bad"}`}
              >
                {r.advances ? "✓ 진출" : "✕ 탈락"}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
