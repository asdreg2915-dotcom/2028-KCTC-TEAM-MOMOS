import Link from "next/link";
import { score } from "@/lib/score";
import type { Session } from "@/lib/types";
import { circled } from "./ui";

/** 카탈로그 스펙 목록 한 줄 */
export default function SessionRow({ session: s, index }: { session: Session; index: number }) {
  const sc = score(s);
  const status = s.status === "answering" ? "풀이 중" : sc.done ? null : "채점 중";
  return (
    <Link href={`/session/${s.id}`} className="flex items-start gap-3 border-b border-line py-3 active:opacity-60">
      <span className="pt-0.5 text-base text-muted">{circled(index)}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate font-bold">{s.title || `${s.setCount}세트 트라이앵귤레이션`}</div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 font-mono text-xs text-muted">
          <span>{s.date}</span>
          {s.beans.length > 0 && <span>원두 {s.beans.length}종</span>}
          {s.note.trim() && <span>노트</span>}
        </div>
        <ResultStrip session={s} />
      </div>
      {status ? (
        <span className="shrink-0 font-mono text-xs uppercase text-accent">[ {status} ]</span>
      ) : (
        <span className="shrink-0 font-mono text-lg font-medium tabular-nums">
          {sc.correct}/{sc.total}
        </span>
      )}
    </Link>
  );
}

/** 세트별 맞힘/틀림 */
function ResultStrip({ session }: { session: Session }) {
  if (session.status === "answering") return null;
  return (
    <div className="mt-2 flex gap-0.5" aria-hidden>
      {session.sets.map((set, i) => (
        <i
          key={i}
          className={`block h-1.5 w-4 rounded-full ${
            set.answer === null ? "bg-line" : set.pick === set.answer ? "bg-ok" : "bg-bad"
          }`}
        />
      ))}
    </div>
  );
}

