"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import ProfileForm from "@/components/ProfileForm";
import SessionCard from "@/components/SessionCard";
import TabBar from "@/components/TabBar";
import { card, KO_DAY, shell } from "@/components/ui";
import WeekStrip from "@/components/WeekStrip";
import WorkoutCard from "@/components/WorkoutCard";
import { accuracy, badges, perfects, streak, thisWeek } from "@/lib/stats";
import { activeProfile, createSession, today, useDb } from "@/lib/store";
import type { SetCount } from "@/lib/types";

export default function Home() {
  const db = useDb();
  const router = useRouter();
  if (!db) return null;

  const me = activeProfile(db);
  if (!me) {
    return (
      <main className={shell}>
        <p className="label">MOMOS · KCTC 2028</p>
        <section className={card}>
          <h1 className="text-title font-bold">트라이앵귤레이션 훈련 기록</h1>
          <p className="text-body text-sub">답안지, 채점, 문제 원두, 복기 노트가 프로필마다 쌓여요. 이름으로 시작하세요.</p>
          <ProfileForm />
        </section>
      </main>
    );
  }

  const mine = db.sessions
    .filter((s) => s.profileId === me.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  const week = thisWeek(mine);
  const weekAcc = accuracy(week.sessions);
  const days = streak(mine);
  const t = today();
  const myPlans = db.plans.filter((p) => p.profileId === me.id);
  const todayPlans = myPlans.filter((p) => p.date === t).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
  const now = new Date();

  const start = (setCount: SetCount) => {
    const s = createSession({ profileId: me.id, title: todayPlans[0]?.title ?? "", date: t, setCount });
    router.push(`/session/${s.id}`);
  };

  return (
    <main className={shell}>
      <header className="flex items-center gap-3">
        <div className="flex-1">
          <p className="text-cap text-sub">
            {now.getMonth() + 1}월 {now.getDate()}일 {KO_DAY[now.getDay()]}요일
          </p>
          <h1 className="text-title font-bold">{me.name}님의 훈련</h1>
        </div>
        <Link href="/profile" aria-label={`프로필 ${me.name}`} className="flex size-12 items-center justify-center rounded-full bg-raised text-lead font-bold">
          {me.name.slice(0, 1)}
        </Link>
      </header>

      <WeekStrip days={week.days} trained={new Set(mine.map((s) => s.date))} planned={new Set(myPlans.map((p) => p.date))} today={t} />

      <section className="mt-2 flex flex-col gap-3" aria-labelledby="today-h">
        <div className="flex items-baseline justify-between">
          <h2 id="today-h" className="text-lead font-bold">
            오늘의 훈련
          </h2>
          <Link href={`/calendar?d=${t}`} className="-mr-2 flex min-h-11 min-w-11 items-center justify-center px-2 text-body font-semibold text-sub">
            일정
          </Link>
        </div>
        {todayPlans.length > 0 && (
          <ul className="flex flex-col gap-1">
            {todayPlans.map((p) => (
              <li key={p.id} className="flex items-center gap-3 text-body">
                <span className="num w-12 text-accent">{p.time || "종일"}</span>
                <span className="font-semibold">{p.title}</span>
              </li>
            ))}
          </ul>
        )}
        <WorkoutCard n={8} onStart={() => start(8)} />
        <WorkoutCard n={6} onStart={() => start(6)} />
      </section>

      <section className={`${card} mt-2`} aria-label="이번 주">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-body font-bold">이번 주</h2>
            <p className="text-cap text-sub">{weekAcc.graded ? `채점한 ${weekAcc.graded}세트 중 ${weekAcc.correct}세트` : "채점한 세트가 아직 없어요"}</p>
          </div>
          <p className="text-right">
            <span className="num-x text-hero">{weekAcc.rate === null ? "—" : weekAcc.rate}</span>
            {weekAcc.rate !== null && <span className="num-x text-stat">%</span>}
            <span className="block text-cap text-sub">정답률</span>
          </p>
        </div>
        <dl className="grid grid-cols-3 divide-x divide-line border-t border-line pt-4">
          <Kpi label="세션" value={week.sessions.length} />
          <Kpi label="만점" value={perfects(week.sessions)} />
          <Kpi label="연속 훈련" value={days} unit="일" icon />
        </dl>
      </section>

      <div className="mt-2 flex items-center justify-between">
        <h2 className="text-lead font-bold">활동</h2>
        {mine.length > 0 && (
          <Link href="/stats" className="flex min-h-11 items-center text-body font-semibold text-accent">
            통계 보기
          </Link>
        )}
      </div>
      {mine.length === 0 ? (
        <p className={`${card} text-body text-sub`}>위에서 훈련을 골라 첫 답안지를 열어 보세요.</p>
      ) : (
        mine.map((s) => <SessionCard key={s.id} session={s} author={me.name} badges={badges(s, mine)} />)
      )}

      <TabBar />
    </main>
  );
}

function Kpi({ label, value, unit, icon }: { label: string; value: number; unit?: string; icon?: boolean }) {
  return (
    <div className="px-3 first:pl-0">
      <dt className="text-cap text-sub">{label}</dt>
      <dd className="flex items-center gap-1">
        {icon && value > 0 && <Icon name="flame" className="size-5 text-accent" />}
        <span className="num text-stat">{value}</span>
        {unit && <span className="text-body text-sub">{unit}</span>}
      </dd>
    </div>
  );
}
