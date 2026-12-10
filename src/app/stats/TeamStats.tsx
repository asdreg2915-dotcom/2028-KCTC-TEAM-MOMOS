"use client";

import { MeterList } from "@/components/Charts";
import Crown from "@/components/Crown";
import ProfileFace from "@/components/ProfileFace";
import { card } from "@/components/ui";
import { koDate } from "@/lib/calendar";
import { clock } from "@/lib/rules";
import { useShelfDb } from "@/lib/shelf/store";
import { teamRanking, teamSessions, type TeamSession } from "@/lib/team";
import type { Db, Profile, Session } from "@/lib/types";

/** 통계 · 팀: 사람별 정답률 → 세션(같은 방, 예전 기록은 같은 날 · 같은 세트 수)마다 개인 정답률 · 시간과 복기 멘트 비교 */
export default function TeamStats({ db, me, sessions }: { db: Db; me: Profile; sessions: Session[] }) {
  useShelfDb(); // 캐릭터가 팀 저장에서 들어오면 다시 그린다
  const ranking = teamRanking(sessions, db.profiles);
  const groups = teamSessions(sessions, db.profiles);

  if (!groups.length)
    return (
      <p className={`${card} text-body text-sub`}>
        팀원들이 채점까지 끝낸 답안지가 쌓이면 세션마다 서로의 정답률과 복기를 비교할 수 있어요. 기록은 팀 저장으로 자동으로 모여요.
      </p>
    );

  return (
    <>
      <section className={card} aria-label="사람별 정답률">
        <div>
          <h2 className="label">사람별 정답률</h2>
          <p className="mt-1 text-cap text-sub">채점한 세트 기준 · 세션 {groups.length}개</p>
        </div>
        <MeterList
          rows={ranking.map((r) => ({
            key: r.profile.id,
            label: r.profile.id === me.id ? `${r.profile.name} (나)` : r.profile.name,
            value: r.rate,
            detail: `${r.correct}/${r.graded}`,
          }))}
        />
      </section>

      <h2 className="mt-4 text-lead font-bold">세션별 비교</h2>
      {groups.map((g) => (
        <GroupCard key={g.key} db={db} group={g} me={me} />
      ))}
    </>
  );
}

/** 세션 하나: 한 사람당 한 칸에 순위 · 캐릭터 · 정답 · 시간 · 복기를 함께 */
function GroupCard({ db, group, me }: { db: Db; group: TeamSession; me: Profile }) {
  return (
    <section className="mb-4 flex flex-col overflow-hidden rounded-card border-2 border-accent bg-surface" aria-label={`${koDate(group.date)} ${group.setCount}세트`}>
      <header className="flex items-center justify-between gap-2 bg-accent px-4 py-3 text-on-accent">
        <div className="min-w-0">
          <h3 className="text-lead font-bold">
            {koDate(group.date)} <span className="whitespace-nowrap">· {group.setCount}세트</span>
          </h3>
          <p className="text-cap">
            {group.room ? "함께 푼 세션" : "같은 날 기록"} · {group.rows.length}명{group.beans.length ? ` · ${group.beans.join(", ")}` : ""}
          </p>
        </div>
        <span className="shrink-0 text-right">
          <span className="num text-title">{group.rate}%</span>
          <span className="block text-cap">팀 정답률</span>
        </span>
      </header>
      <div className="p-4">
      <ol className="flex flex-col">
        {group.rows.map((r, i) => (
          <li key={r.session.id} className="flex flex-col gap-2 border-t border-line py-3 first:border-0 first:pt-0 last:pb-0">
            <div className="flex items-center gap-3">
              <span className="flex w-6 shrink-0 flex-col items-center" aria-label={`${i + 1}등`}>
                <Crown rank={i + 1} />
                <span className={`num text-body ${i < 3 ? "text-text" : "text-sub"}`}>{i + 1}</span>
              </span>
              <ProfileFace db={db} id={r.session.profileId} />
              <span className="min-w-0 flex-1 text-body font-semibold">
                {r.name}
                {r.session.profileId === me.id && <span className="whitespace-nowrap text-sub"> · 나</span>}
              </span>
              <span className="text-right">
                <span className="num text-lead">
                  {r.correct}/{r.graded}
                </span>
                <span className="block text-cap text-sub">
                  {r.rate}%{r.session.timeMs !== null ? ` · ${clock(r.session.timeMs)}` : ""}
                </span>
              </span>
            </div>
            {r.session.note.trim() ? (
              <figure className="ml-9 flex flex-col gap-1 rounded-btn bg-raised p-3">
                <blockquote className="whitespace-pre-line text-body font-semibold">
                  <span className="text-lead text-sub" aria-hidden>“</span>
                  {r.session.note.trim()}
                  <span className="text-lead text-sub" aria-hidden>”</span>
                </blockquote>
                <figcaption className="self-end text-cap text-sub">— {r.name}</figcaption>
              </figure>
            ) : (
              <p className="ml-9 rounded-btn bg-raised p-3 text-body text-sub">한줄평 없음</p>
            )}
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}
