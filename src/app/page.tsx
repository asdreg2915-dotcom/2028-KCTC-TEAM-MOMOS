"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import ProfileForm from "@/components/ProfileForm";
import Celebrate from "@/components/progress/Celebrate";
import DuelBoard from "@/components/duel/DuelBoard";
import InProgress from "@/components/room/InProgress";
import RoomBanner from "@/components/room/RoomBanner";
import SessionCard from "@/components/SessionCard";
import Avatar from "@/components/shelf/Avatar";
import TabBar from "@/components/TabBar";
import { card, KO_WEEK, metrics, shell, TYPE } from "@/components/ui";
import { accuracy, perfects, streak, thisWeek } from "@/lib/stats";
import { createRoom, myOpenRoom } from "@/lib/rooms";
import { activeProfile, today, useDb } from "@/lib/store";
import { useFastSync } from "@/lib/sync/client";
import type { SetCount } from "@/lib/types";

export default function Home() {
  const db = useDb();
  const router = useRouter();
  // 다른 사람이 연 세션 방이 빨리 보이게 홈에서는 10초마다 맞춘다
  useFastSync(10_000);
  if (!db)
    return (
      <main className={shell} aria-busy>
        <TabBar />
      </main>
    );

  const me = activeProfile(db);
  if (!me) {
    return (
      <main className={shell}>
        <section className={card}>
          <h1 className="text-title font-bold">트라이앵귤레이션 훈련 기록</h1>
          <p className="text-body text-sub">답안지, 채점, 문제 원두, 복기 노트가 프로필마다 쌓여요. 이름으로 시작하세요.</p>
          <ProfileForm />
        </section>
      </main>
    );
  }

  const all = db.sessions
    .filter((s) => s.profileId === me.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  // 끝낸(제출한) 세션만 기록 · 통계로, 나머지는 '진행 중'
  const going = all.filter((s) => s.status !== "submitted" && s.submittedAt === null);
  const mine = all.filter((s) => !going.includes(s));
  const week = thisWeek(mine);
  const weekAcc = accuracy(week.sessions);
  const days = streak(mine);
  const todayIdx = week.days.indexOf(today());
  const maxDay = Math.max(1, ...week.perDay);

  /** 세션 만들기: 방을 열고 내 답안지로. 다른 기기 홈에는 '참여하기'가 뜬다 */
  // 한 사람이 한 번에 방 하나: 이미 연 방(아직 제출 전)이 있으면 그리로
  const start = (setCount: SetCount) => {
    const open = myOpenRoom(db, me.id, Date.now());
    if (open) {
      if (confirm(`이미 열어 둔 ${open.setCount}세트 방이 있어요. 방은 한 번에 하나만 열 수 있어요.\n그 방으로 갈까요?`)) router.push(`/session/${open.id}`);
      return;
    }
    router.push(`/session/${createRoom(me.id, setCount).id}`);
  };

  return (
    <main className={shell}>
      <header className="flex items-center gap-3">
        <div className="flex-1">
          <h1 className="text-title font-bold">{me.name}님의 훈련</h1>
        </div>
        <Avatar id={me.id} name={me.name} />
      </header>

      <RoomBanner db={db} me={me} />

      <section className={card} aria-label="이번 주">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="label">이번 주 정답률</h2>
            <p className="num-x text-hero">{weekAcc.rate === null ? "—" : `${weekAcc.rate}%`}</p>
            <p className="mt-2 text-cap text-sub">{weekAcc.graded ? `${weekAcc.graded}세트 중 ${weekAcc.correct}세트` : "채점한 세트가 아직 없어요"}</p>
          </div>
          <div className="flex h-24 items-end gap-1" role="img" aria-label={`요일별 세션 수 ${week.perDay.map((n, i) => `${KO_WEEK[i]} ${n}`).join(", ")}`}>
            {week.perDay.map((n, i) => (
              <div key={i} className="flex h-full w-4 flex-col items-center justify-end gap-1">
                <span className={`num text-cap ${i === todayIdx ? "text-accent" : "text-sub"}`}>{n || ""}</span>
                <span
                  className={`w-full rounded-t-mark ${i === todayIdx ? "bg-accent" : n ? "bg-sub" : "bg-raised"}`}
                  style={{ height: `${n ? (n / maxDay) * 70 : 6}%` }}
                />
                <span className={`text-cap ${i === todayIdx ? "text-accent" : "text-sub"}`}>{KO_WEEK[i]}</span>
              </div>
            ))}
          </div>
        </div>
        <dl className={`${metrics} border-t border-line pt-4`}>
          <Kpi label="세션" value={week.sessions.length} />
          <Kpi label="만점" value={perfects(week.sessions)} />
          <Kpi label="연속" value={days} unit="일" icon />
        </dl>
      </section>

      <section className="grid grid-cols-2 gap-3" aria-label="세션 만들기">
        <StartButton n={8} sub="24잔 · 준결선·결선" onClick={() => start(8)} primary />
        <StartButton n={6} sub="18잔 · 예선·본선" onClick={() => start(6)} />
      </section>

      <InProgress db={db} sessions={going} />
      <DuelBoard db={db} me={me.id} />

      <div className="mt-2 flex items-center justify-between">
        <h2 className="text-lead font-bold">최근 기록</h2>
        {mine.length > 0 && (
          <Link href="/stats" className="flex min-h-11 items-center text-body font-semibold text-accent">
            통계 보기
          </Link>
        )}
      </div>
      {mine.length === 0 ? (
        <p className={`${card} text-body text-sub`}>끝낸 세션이 여기에 쌓여요. 위에서 세트 수를 골라 세션을 만들면 팀원 홈에 '참여하기'가 떠요.</p>
      ) : (
        mine.map((s) => <SessionCard key={s.id} session={s} />)
      )}

      <TabBar />
      <Celebrate db={db} profileId={me.id} />
    </main>
  );
}

function Kpi({ label, value, unit, icon }: { label: string; value: number; unit?: string; icon?: boolean }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="flex items-center gap-1">
        {icon && value > 0 && <Icon name="flame" className="size-5 text-accent" />}
        <span className="num text-stat">{value}</span>
        {unit && <span className="text-body text-sub">{unit}</span>}
      </dd>
    </div>
  );
}

function StartButton({ n, sub, onClick, primary }: { n: SetCount; sub: string; onClick: () => void; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-start gap-1 rounded-card p-4 text-left active:opacity-80 ${primary ? "bg-accent text-on-accent" : "bg-surface text-text"}`}
    >
      <span className={`flex w-full items-center justify-between text-cap font-bold uppercase ${primary ? "" : TYPE[n].text}`}>
        세션 만들기 <Icon name="plus" className="size-5" />
      </span>
      <span className="num text-stat">{n}세트</span>
      <span className={`text-cap ${primary ? "" : "text-sub"}`}>{sub}</span>
    </button>
  );
}
