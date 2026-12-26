import Link from "next/link";
import Icon from "@/components/Icon";
import { TYPE } from "@/components/ui";
import { clock } from "@/lib/rules";
import { score } from "@/lib/score";
import type { Session } from "@/lib/types";

/** 캘린더 하루 기록 한 줄: 세트 수 · 원두 → 점수 · 시간 */
export default function SessionRow({ session: s }: { session: Session }) {
  const sc = score(s);
  const answering = s.status === "answering";
  const sub = [answering ? "풀이 중" : sc.done ? null : `△ 채점 ${sc.graded}/${sc.total}`, s.beans.length ? `원두 ${s.beans.length}종` : null].filter(Boolean).join(" · ");
  return (
    <li className="border-b border-line last:border-0">
      <Link href={`/session/${s.id}`} className="flex min-h-14 items-center gap-3 py-2 active:opacity-60">
        <i className={`block h-8 w-1 shrink-0 rounded-full ${TYPE[s.setCount].bg}`} aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-body font-semibold">{s.title || `${s.setCount}세트`}</span>
          {sub && <span className="block text-cap text-sub">{sub}</span>}
        </span>
        {!answering && (
          <span className="text-right">
            <span className="num block text-lead">
              {sc.correct}/{sc.total}
            </span>
            {s.timeMs !== null && <span className="num block text-cap text-sub">{clock(s.timeMs)}</span>}
          </span>
        )}
        <Icon name="next" className="size-5 shrink-0 text-sub" />
      </Link>
    </li>
  );
}
