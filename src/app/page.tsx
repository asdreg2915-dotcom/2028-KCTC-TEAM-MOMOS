"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { fileName, MiniSheet, Polaroid } from "@/components/bits";
import IconTile from "@/components/IconTile";
import NewSheetCards from "@/components/NewSheetCards";
import ProfileForm from "@/components/ProfileForm";
import { EN_MONTHS, shell } from "@/components/ui";
import { score } from "@/lib/score";
import { activeProfile, createSession, today, useDb } from "@/lib/store";
import type { Session, SetCount } from "@/lib/types";

/** 무드보드에 사진을 흩어 놓을 자리 (left %, top px) */
const SLOTS: [number, number][] = [
  [37, 6], [62, 186], [12, 40], [88, 16], [38, 208], [63, 58], [86, 212], [14, 196],
];

export default function Home() {
  const db = useDb();
  const router = useRouter();
  if (!db) return null;

  const me = activeProfile(db);
  const now = new Date();
  const month = EN_MONTHS[now.getMonth()].toLowerCase();

  if (!me) {
    return (
      <main className={shell}>
        <TopRow />
        <section className="panel flex flex-col gap-4 bg-cream p-6">
          <h1 className="text-[44px] font-bold leading-none tracking-[-0.04em]">{month}</h1>
          <p className="font-mono text-[13px] leading-relaxed">
            트라이앵귤레이션 훈련 기록. 답안지와 복기 노트, 일정은 프로필마다 따로 쌓여요.
          </p>
          <ProfileForm />
        </section>
      </main>
    );
  }

  const mine = db.sessions.filter((s) => s.profileId === me.id);
  const monthKey = today().slice(0, 7);
  const thisMonth = mine.filter((s) => s.date.startsWith(monthKey));
  const totals = mine.reduce(
    (acc, s) => {
      const sc = score(s);
      return { correct: acc.correct + sc.correct, graded: acc.graded + sc.graded };
    },
    { correct: 0, graded: 0 },
  );
  const rate = totals.graded ? Math.round((totals.correct / totals.graded) * 100) : null;
  const beans = [...new Set(thisMonth.flatMap((s) => s.beans))];

  const start = (setCount: SetCount) => {
    const s = createSession({ profileId: me.id, title: "", date: today(), setCount });
    router.push(`/session/${s.id}`);
  };

  return (
    <main className={shell}>
      <TopRow name={me.name} />

      <Moodboard month={month} sessions={thisMonth.slice(0, SLOTS.length)} beans={beans} rate={rate} count={thisMonth.length} />

      <NewSheetCards onStart={start} />

      <section className="panel flex flex-col gap-5 bg-paper px-4 pb-6 pt-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[28px] font-bold leading-none tracking-[-0.03em]">records</h2>
          <span className="label">[ {mine.length} files ]</span>
        </div>
        {mine.length === 0 ? (
          <p className="font-mono text-[13px] text-muted">위 카드로 답안지를 열면 여기에 쌓여요.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-6">
            {mine.map((s) => (
              <Link key={s.id} href={`/session/${s.id}`} className="active:opacity-70">
                <Polaroid caption={fileName(s)} sub={<Score session={s} />}>
                  <MiniSheet session={s} size={s.setCount === 8 ? 9 : 11} />
                </Polaroid>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function TopRow({ name }: { name?: string }) {
  return (
    <div className="flex items-center gap-2 px-1">
      <span className="flex-1 font-mono text-[13px] text-frame-muted">kctc 2028 / momos</span>
      {name && <IconTile icon="calendar" href="/calendar" label="캘린더" />}
      {name && <IconTile icon="user" href="/profile" label={`프로필 ${name}`} />}
    </div>
  );
}

function Score({ session }: { session: Session }) {
  const sc = score(session);
  if (session.status === "answering") return <span className="shrink-0 text-muted">풀이중</span>;
  if (!sc.done) return <span className="shrink-0 text-muted">채점중</span>;
  return <span className="shrink-0 font-medium">{sc.correct}/{sc.total}</span>;
}

/** september 무드보드: 이번 달 답안지 사진을 흩어 놓고, 원두 이름을 한 줄로 */
function Moodboard({
  month,
  sessions,
  beans,
  rate,
  count,
}: {
  month: string;
  sessions: Session[];
  beans: string[];
  rate: number | null;
  count: number;
}) {
  return (
    <section className="panel relative flex flex-col bg-cream px-5 pb-5 pt-6">
      <h1 className="text-[44px] font-bold leading-none tracking-[-0.04em]">{month}</h1>

      <div className="relative mt-4 h-[280px]">
        <p className="absolute inset-x-0 top-[150px] flex flex-wrap justify-between gap-x-3 gap-y-1 font-mono text-[12px] uppercase leading-tight">
          {beans.length > 0 ? beans.map((b) => <span key={b}>{b}</span>) : <span>채점 후 문제 원두를 적으면 여기에 모여요</span>}
        </p>
        {SLOTS.map(([left, top], i) => {
          const s = sessions[i];
          const style = { left: `${left}%`, top };
          return s ? (
            <Link
              key={s.id}
              href={`/session/${s.id}`}
              style={style}
              className="absolute flex size-[66px] -translate-x-1/2 items-center justify-center bg-fog-in shadow-[0_1px_3px_rgba(0,0,0,0.2)] active:scale-95"
              aria-label={`${s.date} 답안지`}
            >
              <MiniSheet session={s} size={s.setCount === 8 ? 4 : 5} />
            </Link>
          ) : i < 3 && sessions.length === 0 ? (
            <span key={i} style={style} className="absolute size-[66px] -translate-x-1/2 border border-dashed border-ink/25" />
          ) : null;
        })}
      </div>

      <div className="mt-2 flex items-end justify-between gap-3">
        <span className="font-mono text-[12px] leading-relaxed">
          [ this month ]<br />훈련 {count}회
        </span>
        {rate !== null && (
          <span className="text-right">
            <span className="block text-[56px] font-bold leading-[0.9] tracking-[-0.05em] tabular-nums">{rate}%</span>
            <span className="font-mono text-[12px]">accuracy, all time</span>
          </span>
        )}
      </div>
    </section>
  );
}
