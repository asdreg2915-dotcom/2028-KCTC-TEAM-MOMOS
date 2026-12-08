import Link from "next/link";
import { koDate } from "@/lib/calendar";
import { clock } from "@/lib/rules";
import { score } from "@/lib/score";
import { BADGE_NAME, type Badge, pct } from "@/lib/stats";
import type { Session } from "@/lib/types";
import Icon from "./Icon";
import MiniMap from "./MiniMap";
import { chip, TYPE } from "./ui";

/**
 * 활동 카드 (러닝 앱 피드 관례): 사람·날짜 줄 → 제목 → 세로줄로 나눈 지표 → 미니맵 → 배지.
 */
export default function SessionCard({ session, author, badges = [] }: { session: Session; author?: string; badges?: Badge[] }) {
  const sc = score(session);
  const answering = session.status === "answering";
  const type = TYPE[session.setCount];
  const status = answering ? "풀이 중" : sc.done ? null : `채점 ${sc.graded}/${sc.total}`;

  return (
    <Link href={`/session/${session.id}`} className="flex flex-col gap-4 rounded-card bg-surface p-4 active:opacity-80">
      <div className="flex items-center gap-3">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${type.bg} text-body font-bold text-on-accent`}>
          {author ? author.slice(0, 1) : session.setCount}
        </span>
        <span className="flex-1">
          <span className="block text-body font-semibold">{author ?? `${session.setCount}세트`}</span>
          <span className="block text-cap text-sub">
            {koDate(session.date)} · {session.setCount}세트 · {type.name}
          </span>
        </span>
        {status && <span className={`${chip} text-warn`}>{status}</span>}
      </div>

      <h3 className="-mb-1 text-lead font-bold">{session.title || `${session.setCount}세트 트라이앵귤레이션`}</h3>

      <dl className="grid grid-cols-3 divide-x divide-line">
        <Metric label="점수" value={answering ? "—" : `${sc.correct}/${sc.total}`} first />
        <Metric label="정답률" value={answering || !sc.graded ? "—" : `${pct(sc.correct, sc.graded)}%`} />
        <Metric label="시간" value={session.timeMs !== null ? clock(session.timeMs) : "—"} />
      </dl>

      <MiniMap session={session} />

      {badges.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {badges.map((b) => (
            <li key={b} className={`${chip} text-accent`}>
              <Icon name={b === "perfect" ? "medal" : "trophy"} className="size-4" /> {BADGE_NAME[b]}
            </li>
          ))}
        </ul>
      )}
    </Link>
  );
}

function Metric({ label, value, first }: { label: string; value: string; first?: boolean }) {
  return (
    <div className={first ? "pr-3" : "px-3"}>
      <dt className="text-cap text-sub">{label}</dt>
      <dd className="num text-title">{value}</dd>
    </div>
  );
}
