"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import { useNow } from "@/components/room/useNow";
import { card } from "@/components/ui";
import { recordGaps, type Gap } from "@/lib/audit";
import { koDate } from "@/lib/calendar";
import { clock } from "@/lib/rules";
import { useSyncState } from "@/lib/sync/client";
import type { Db } from "@/lib/types";

const KIND: Record<Gap["kind"], string> = { unsubmitted: "제출 안 함", ungraded: "채점 안 함", partial: "채점하다 멈춤" };

/** 기록 점검: 3분 넘게 풀었는데 제출 · 채점이 안 끝난 팀 전체 답안지 (세트 수 필터와 상관없이 모두) */
export default function RecordCheck({ db }: { db: Db }) {
  const sync = useSyncState();
  const now = useNow();
  const gaps = recordGaps(db, (id) => sync?.meta[`s:${id}`]?.u, now);
  return (
    <section className={card} aria-label="기록 점검">
      <div>
        <h2 className="label">기록 점검{gaps.length ? ` · ${gaps.length}개 확인 필요` : ""}</h2>
        <p className="mt-1 text-cap text-sub">3분 넘게 풀었는데 제출이나 채점이 끝나지 않은 기록이에요.</p>
      </div>
      {gaps.length === 0 ? (
        <p className="text-body">빠진 기록이 없어요.</p>
      ) : (
        <ul className="flex flex-col">
          {gaps.map((g) => (
            <li key={g.session.id} className="border-t border-line first:border-0">
              <Link href={`/session/${g.session.id}`} className="flex min-h-12 items-center gap-3 py-2 active:opacity-70">
                <span className="min-w-0 flex-1">
                  <span className="block text-body font-semibold">
                    {g.name} <span className="whitespace-nowrap">· {KIND[g.kind]}</span>
                  </span>
                  <span className="block text-cap text-sub">
                    {koDate(g.session.date)} · {g.session.setCount}세트 · {clock(g.playMs)}
                  </span>
                </span>
                <Icon name="next" className="size-5 shrink-0 text-sub" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
