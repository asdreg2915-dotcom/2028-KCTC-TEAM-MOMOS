"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import HandCircle from "@/components/HandCircle";
import Header, { Tabs } from "@/components/Header";
import SessionRow from "@/components/SessionRow";
import { card, field, shell, WEEKDAYS } from "@/components/ui";
import { koDate, monthWeeks } from "@/lib/calendar";
import { score } from "@/lib/score";
import { activeProfile, addPlan, createSession, deletePlan, parseYmd, today, useDb, ymd } from "@/lib/store";
import type { SetCount } from "@/lib/types";

export default function CalendarView() {
  const db = useDb();
  const router = useRouter();
  const params = useSearchParams();
  const initial = /^\d{4}-\d{2}-\d{2}$/.test(params.get("d") ?? "") ? params.get("d")! : today();

  const [selected, setSelected] = useState(initial);
  const [view, setView] = useState(() => {
    const d = parseYmd(initial);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");

  if (!db) return null;
  const me = activeProfile(db);
  if (!me) {
    return (
      <main className={shell}>
        <Header back="/" />
        <p className="text-muted">홈에서 프로필을 먼저 만들어 주세요.</p>
      </main>
    );
  }

  const sessions = db.sessions.filter((s) => s.profileId === me.id);
  const plans = db.plans
    .filter((p) => p.profileId === me.id)
    .sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
  const t = today();

  const move = (delta: number) =>
    setView(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const monthKey = `${view.y}-${String(view.m + 1).padStart(2, "0")}`;
  const monthSessions = sessions.filter((s) => s.date.startsWith(monthKey));
  const monthTotals = monthSessions.reduce(
    (a, s) => {
      const sc = score(s);
      return { c: a.c + sc.correct, g: a.g + sc.graded };
    },
    { c: 0, g: 0 },
  );

  const daySessions = sessions.filter((s) => s.date === selected);
  const dayPlans = plans.filter((p) => p.date === selected);

  const start = (n: SetCount) => {
    const s = createSession({ profileId: me.id, title: "", date: selected, setCount: n });
    router.push(`/session/${s.id}`);
  };

  const submitPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addPlan({ profileId: me.id, date: selected, time, title });
    setTitle("");
    setTime("");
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

      <header className="-mt-4 flex items-end justify-between gap-3">
        <div>
          <span className="label">[ {view.y} ]</span>
          <h1 className="text-[56px] font-bold leading-[0.95] tracking-[-0.04em]">{view.m + 1}월</h1>
        </div>
        <div className="flex gap-1 pb-1">
          <button type="button" onClick={() => move(-1)} aria-label="이전 달" className="rounded-xl bg-cell px-3 py-2 font-mono text-sm">
            ←
          </button>
          <button
            type="button"
            onClick={() => {
              const d = new Date();
              setView({ y: d.getFullYear(), m: d.getMonth() });
              setSelected(t);
            }}
            className="rounded-xl bg-cell px-3 py-2 font-mono text-sm"
          >
            오늘
          </button>
          <button type="button" onClick={() => move(1)} aria-label="다음 달" className="rounded-xl bg-cell px-3 py-2 font-mono text-sm">
            →
          </button>
        </div>
      </header>
      <Tabs active="calendar" />

      <section className={`${card} px-2 pb-2 pt-3`}>
        <div className="grid grid-cols-7 pb-2">
          {WEEKDAYS.map((w, i) => (
            <span key={w} className={`text-center font-mono text-xs ${i >= 5 ? "text-muted" : ""}`}>
              {w}
            </span>
          ))}
        </div>
        {monthWeeks(view.y, view.m).map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 border-t border-line">
            {week.map((d, di) => {
              if (!d) return <span key={di} />;
              const key = ymd(d);
              const ds = sessions.filter((s) => s.date === key);
              const dp = plans.filter((p) => p.date === key);
              const isSel = key === selected;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  aria-label={`${koDate(key)} 기록 ${ds.length}개 일정 ${dp.length}개`}
                  aria-pressed={isSel}
                  className="flex min-h-[78px] flex-col items-start gap-1 px-1 pb-1.5 pt-1.5 text-left"
                >
                  <span
                    className={`flex size-8 items-center justify-center rounded-full text-[19px] font-bold leading-none tracking-tight tabular-nums ${
                      isSel ? "bg-ink text-bg" : key === t ? "text-accent underline decoration-2 underline-offset-4" : ""
                    }`}
                  >
                    {d.getDate()}
                  </span>
                  {ds.length > 0 && <DayScore sessions={ds} />}
                  {dp.length > 0 && (
                    <HandCircle className="-ml-1 max-w-[calc(100%+4px)] !px-1.5 text-accent">
                      <span className="line-clamp-2 block break-all text-[14px] leading-[0.95]">
                        {dp[0].title}
                      </span>
                    </HandCircle>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </section>

      {monthSessions.length > 0 && (
        <p className="flex justify-between font-mono text-xs text-muted">
          <span>[ {view.m + 1}월 ] 훈련 {monthSessions.length}회</span>
          {monthTotals.g > 0 && <span>정답률 {Math.round((monthTotals.c / monthTotals.g) * 100)}%</span>}
        </p>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold tracking-tight">{koDate(selected)}</h2>

        <div className="flex flex-col gap-1">
          <span className="label">[ 기록 ]</span>
          {daySessions.length === 0 ? (
            <p className="py-2 text-sm text-muted">이 날 기록이 없어요.</p>
          ) : (
            <ul>
              {daySessions.map((s, i) => (
                <li key={s.id}>
                  <SessionRow session={s} index={i + 1} />
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-4 pt-2">
            {([8, 6] as SetCount[]).map((n) => (
              <button key={n} type="button" onClick={() => start(n)} className="font-mono text-sm uppercase tracking-wide">
                [+] {n}세트 답안지
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="label">[ 일정 ]</span>
          {dayPlans.length > 0 && (
            <ul className={`${card} px-4 py-1`}>
              {dayPlans.map((p) => (
                <li key={p.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                  <span className="w-12 shrink-0 font-mono text-sm tabular-nums text-muted">{p.time || "종일"}</span>
                  <span className="pen flex-1 text-[22px] text-accent">{p.title}</span>
                  <button
                    type="button"
                    onClick={() => deletePlan(p.id)}
                    aria-label={`${p.title} 일정 삭제`}
                    className="font-mono text-xs text-muted"
                  >
                    [×]
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={submitPlan} className="flex flex-wrap gap-2">
            <input
              id="plan-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 모의대회, 8세트 연습"
              aria-label="일정 이름"
              maxLength={40}
              className={`${field} min-w-40 flex-1`}
            />
            <input
              id="plan-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              aria-label="시간 (선택)"
              className={`${field} w-28`}
            />
            <button
              type="submit"
              disabled={!title.trim()}
              className="rounded-xl bg-ink px-4 font-mono text-sm text-bg disabled:opacity-30"
            >
              [+] 일정
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

/** 날짜 칸 안의 기록 표시: 채점된 건 점수, 아니면 점 */
function DayScore({ sessions }: { sessions: { status: string; sets: { pick: number | null; answer: number | null }[] }[] }) {
  return (
    <span className="flex flex-col gap-0.5">
      {sessions.slice(0, 2).map((s, i) => {
        const graded = s.sets.filter((x) => x.answer !== null);
        const correct = graded.filter((x) => x.pick === x.answer).length;
        return (
          <span key={i} className="font-mono text-[11px] leading-none tabular-nums">
            {s.status === "answering" || graded.length === 0 ? "●" : `${correct}/${s.sets.length}`}
          </span>
        );
      })}
      {sessions.length > 2 && <span className="font-mono text-[11px] leading-none text-muted">+{sessions.length - 2}</span>}
    </span>
  );
}
