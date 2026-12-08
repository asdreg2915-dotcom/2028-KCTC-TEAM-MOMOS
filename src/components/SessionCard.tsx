import Link from "next/link";
import { koDate } from "@/lib/calendar";
import { clock } from "@/lib/rules";
import { score } from "@/lib/score";
import { pct } from "@/lib/stats";
import type { Session } from "@/lib/types";
import SetStrip from "./SetStrip";
import { chip, metrics, TYPE } from "./ui";

/** 활동 카드: 날짜·종류 → 지표 줄 → 세트 결과 띠 */
export default function SessionCard({ session, author }: { session: Session; author?: string }) {
  const sc = score(session);
  const answering = session.status === "answering";
  const status = answering ? "풀이 중" : sc.done ? null : `△ 채점 ${sc.graded}/${sc.total}`;

  return (
    <Link href={`/session/${session.id}`} className="flex flex-col gap-3 rounded-card bg-surface p-4 active:opacity-80">
      <div className="flex items-center gap-2">
        <span className="flex-1 truncate text-body font-semibold">
          {session.title || `${session.setCount}세트 트라이앵귤레이션`}
        </span>
        {status && <span className={`${chip} ${answering ? "text-accent" : "text-warn"}`}>{status}</span>}
        <span className={`${chip} ${TYPE[session.setCount].text}`}>{session.setCount}SET</span>
      </div>
      <span className="-mt-2 text-cap text-sub">
        {koDate(session.date)}
        {author && ` · ${author}`}
      </span>

      <dl className={metrics}>
        <Metric label="점수" value={answering ? "—" : `${sc.correct}/${sc.total}`} />
        <Metric label="정답률" value={answering || !sc.graded ? "—" : `${pct(sc.correct, sc.graded)}%`} />
        <Metric label={session.timeMs !== null ? "시간" : "원두"} value={session.timeMs !== null ? clock(session.timeMs) : `${session.beans.length}종`} />
      </dl>

      <SetStrip session={session} size="sm" />
    </Link>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="num text-stat">{value}</dd>
    </div>
  );
}
