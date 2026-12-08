"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Header, { Tabs } from "@/components/Header";
import ProfileForm from "@/components/ProfileForm";
import { card, shell } from "@/components/ui";
import SessionRow from "@/components/SessionRow";
import WeekStrip from "@/components/WeekStrip";
import { score } from "@/lib/score";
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
        <Header />
        <Title />
        <section className={`${card} flex flex-col gap-3 p-5`}>
          <span className="label">[ 프로필 만들기 ]</span>
          <p className="text-sm text-muted">답안지와 복기 노트, 일정은 프로필마다 따로 쌓여요.</p>
          <ProfileForm />
        </section>
      </main>
    );
  }

  const mine = db.sessions.filter((s) => s.profileId === me.id);
  const myPlans = db.plans.filter((p) => p.profileId === me.id);
  const totals = mine.reduce(
    (acc, s) => {
      const sc = score(s);
      return { correct: acc.correct + sc.correct, graded: acc.graded + sc.graded };
    },
    { correct: 0, graded: 0 },
  );
  const rate = totals.graded ? Math.round((totals.correct / totals.graded) * 100) : null;

  const start = (setCount: SetCount) => {
    const s = createSession({ profileId: me.id, title: "", date: today(), setCount });
    router.push(`/session/${s.id}`);
  };

  return (
    <main className={shell}>
      <Header
        right={
          <Link href="/profile" className="font-mono text-sm uppercase tracking-wide">
            [ {me.name} ]
          </Link>
        }
      />
      <div className="-mt-4 flex items-end justify-between gap-3">
        <Title />
      </div>
      <Tabs active="home" />

      <section className={`${card} flex flex-col gap-2 px-3 pb-3 pt-4`}>
        <div className="flex items-center justify-between px-1">
          <span className="label">[ 이번 주 ]</span>
          <Link href="/calendar" className="font-mono text-sm uppercase tracking-wide">
            캘린더 →
          </Link>
        </div>
        <WeekStrip sessions={mine} plans={myPlans} />
      </section>

      <section className="grid grid-cols-2 gap-2">
        {([8, 6] as SetCount[]).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => start(n)}
            className={`${card} flex flex-col gap-3 p-3 text-left active:opacity-80`}
          >
            <span className="flex aspect-[4/3] items-center justify-center rounded-xl bg-tile">
              <TableTiles sets={n} />
            </span>
            <span className="px-1">
              <span className="block text-2xl font-bold leading-none tracking-tight">{n}세트</span>
              <span className="mt-2 block font-mono text-sm uppercase tracking-wide">[+] 새 답안지</span>
            </span>
          </button>
        ))}
      </section>

      {rate !== null && (
        <section className="flex items-end justify-between gap-3 border-y border-line py-4">
          <div>
            <span className="label">[ 누적 정답률 ]</span>
            <div className="mt-1 text-6xl font-bold leading-none tracking-tighter tabular-nums">
              {rate}
              <span className="text-3xl">%</span>
            </div>
          </div>
          <dl className="grid grid-cols-[auto_auto] gap-x-3 gap-y-1 text-right font-mono text-sm">
            <dt className="text-muted">훈련</dt>
            <dd className="tabular-nums">{mine.length}회</dd>
            <dt className="text-muted">세트</dt>
            <dd className="tabular-nums">
              {totals.correct}/{totals.graded}
            </dd>
          </dl>
        </section>
      )}

      <section className="flex flex-col gap-1">
        <span className="label">[ 내 기록 ]</span>
        {mine.length === 0 ? (
          <p className="py-6 text-sm text-muted">위에서 답안지를 열면 여기에 쌓여요.</p>
        ) : (
          <ul className="flex flex-col">
            {mine.map((s, i) => (
              <li key={s.id}>
                <SessionRow session={s} index={i + 1} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

/** 테이블에 깔리는 컵 배열 (세트 × 3행) */
function TableTiles({ sets }: { sets: number }) {
  return (
    <span className="grid grid-flow-col grid-rows-3 gap-[3px]" aria-hidden>
      {Array.from({ length: sets * 3 }, (_, i) => (
        <i key={i} className="block size-2.5 rounded-full border-[1.5px] border-ink/70 bg-cell" />
      ))}
    </span>
  );
}

function Title() {
  return (
    <header>
      <span className="label">[ KCTC 2028 · Team Momos ]</span>
      <h1 className="mt-1 text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">트라이앵귤레이션</h1>
    </header>
  );
}
