"use client";

import Link from "next/link";
import { ColumnChart, MeterList } from "@/components/Charts";
import Icon from "@/components/Icon";
import { card, metrics } from "@/components/ui";
import HardSessions from "./HardSessions";
import { koDate } from "@/lib/calendar";
import { clock } from "@/lib/rules";
import { score } from "@/lib/score";
import { accuracy, byRow, bySet, perfects, personalBests, recentGraded, shortDate } from "@/lib/stats";
import type { Session } from "@/lib/types";

/** 통계 · 개인: 요약 → 최근 세션 → 세트 번호별 → 컵 위치별 → 오답률이 높았던 세션 → 개인 최고 기록 */
export default function PersonalStats({ all, mine, filter }: { all: Session[]; mine: Session[]; filter: "all" | 8 | 6 }) {
  const acc = accuracy(mine);
  const recent = recentGraded(mine, 12);
  const bests = personalBests(all);
  return (
    <>
      <section className={card} aria-label="요약">
        <div>
          <h2 className="label">
            {filter === "all" ? "전체" : `${filter}세트`} 정답률
          </h2>
          <p className="num-x text-hero">
            {acc.rate === null ? "—" : `${acc.rate}%`}
          </p>
          <p className="mt-2 text-cap text-sub">
            채점한 {acc.graded}세트 중 {acc.correct}세트
          </p>
        </div>
        <dl className={`${metrics} border-t border-line pt-4`}>
          <Tile label="세션" value={mine.length} />
          <Tile
            label="채점 완료"
            value={mine.filter((s) => score(s).done).length}
          />
          <Tile label="만점" value={perfects(mine)} />
        </dl>
      </section>

      {mine.length === 0 ? (
        <p className={`${card} text-body text-sub`}>
          채점까지 끝낸 기록이 쌓이면 여기서 흐름과 버릇이 보여요.
        </p>
      ) : (
        <>
          <section className={card}>
            {recent.length === 0 ? (
              <p className="text-cap text-sub">
                최근 세션 정답률: 채점이 끝난 세션이 아직 없어요.
              </p>
            ) : (
              <ColumnChart
                caption="최근 세션 정답률 (%)"
                emphasizeLast
                bars={recent.map((s) => {
                  const sc = score(s);
                  return {
                    key: s.id,
                    label: shortDate(s.date),
                    value: Math.round((sc.correct / sc.total) * 100),
                    detail: `${sc.correct}/${sc.total}${s.timeMs !== null ? ` · ${clock(s.timeMs)}` : ""}`,
                  };
                })}
              />
            )}
          </section>

          <section className={card}>
            <ColumnChart
              caption="세트 번호별 정답률 (%) · 집중력이 떨어지는 구간"
              bars={bySet(mine).map((b) => ({
                key: String(b.set),
                label: `${b.set}`,
                value: b.rate,
                detail: `${b.set}세트 ${b.correct}/${b.graded}`,
              }))}
            />
          </section>

          <section className={card}>
            <div>
              <h2 className="label">컵 위치별 정답률</h2>
              <p className="mt-1 text-cap text-sub">
                정답 컵이 세트의 위 · 가운데 · 아래 자리에 있었을 때 각각 얼마나 맞혔는지예요. 한 자리만 낮으면 그 자리의 정답을 자주 놓친다는 뜻이에요.
              </p>
            </div>
            <MeterList
              rows={byRow(mine).map((r) => ({
                key: String(r.row),
                label: ["위 컵", "가운데 컵", "아래 컵"][r.row - 1],
                value: r.rate,
                detail: `${r.correct}/${r.graded}`,
              }))}
            />
          </section>

          <HardSessions sessions={mine} />
        </>
      )}

      <section className={card} aria-label="개인 최고 기록">
        <h2 className="label">개인 최고 기록</h2>
        {bests.length === 0 ? (
          <p className="text-body text-sub">
            채점이 끝나면 세트 수별 최고 기록이 남아요.
          </p>
        ) : (
          <ul className="flex flex-col">
            {bests.map((b) => (
              <li
                key={b.setCount}
                className="border-t border-line first:border-0"
              >
                <Link
                  href={`/session/${b.session.id}`}
                  className="flex min-h-16 items-center gap-3 active:opacity-70"
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-accent text-on-accent">
                    <Icon name="trophy" className="size-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-body font-semibold">
                      {b.setCount}세트 최고
                    </span>
                    <span className="block text-cap text-sub">
                      {koDate(b.session.date)}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="num text-stat">
                      {b.correct}/{b.setCount}
                    </span>
                    {b.session.timeMs !== null && (
                      <span className="block text-cap text-sub">
                        {clock(b.session.timeMs)}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

    </>
  );
}

function Tile({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="num text-stat">{value}</dd>
    </div>
  );
}
