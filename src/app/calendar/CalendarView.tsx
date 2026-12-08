"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { fileName, MiniSheet } from "@/components/bits";
import HandCircle from "@/components/HandCircle";
import IconTile from "@/components/IconTile";
import { EN_MONTHS, EN_WEEKDAYS, field, shell } from "@/components/ui";
import { monthWeeks } from "@/lib/calendar";
import { score } from "@/lib/score";
import { activeProfile, addPlan, createSession, deletePlan, parseYmd, today, useDb, ymd } from "@/lib/store";
import type { Session, SetCount } from "@/lib/types";

const EN_DAY = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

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
        <IconTile icon="back" href="/" label="뒤로" />
        <p className="px-1 font-mono text-sm text-frame-muted">홈에서 프로필을 먼저 만들어 주세요.</p>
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
  const goToday = () => {
    const d = new Date();
    setView({ y: d.getFullYear(), m: d.getMonth() });
    setSelected(t);
  };

  const monthKey = `${view.y}-${String(view.m + 1).padStart(2, "0")}`;
  const monthSessions = sessions.filter((s) => s.date.startsWith(monthKey));
  const mt = monthSessions.reduce(
    (a, s) => {
      const sc = score(s);
      return { c: a.c + sc.correct, g: a.g + sc.graded };
    },
    { c: 0, g: 0 },
  );

  const daySessions = sessions.filter((s) => s.date === selected);
  const dayPlans = plans.filter((p) => p.date === selected);
  const sel = parseYmd(selected);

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
      <div className="flex items-center justify-between">
        <IconTile icon="back" href="/" label="홈으로" />
        <span className="font-mono text-[13px] text-frame-muted">calendar</span>
        <IconTile icon="today" onClick={goToday} label="오늘로" />
      </div>

      <section className="panel overflow-hidden bg-paper pb-2 pt-5">
        <header className="flex items-start justify-between gap-2 px-4">
          <div>
            <h1 className="text-[48px] font-bold leading-none tracking-[-0.045em]">{EN_MONTHS[view.m]}</h1>
            <div className="mt-2 flex items-center gap-3 font-mono text-[13px]">
              <button type="button" onClick={() => move(-1)} aria-label="이전 달" className="px-1">←</button>
              <span>{view.y}</span>
              <button type="button" onClick={() => move(1)} aria-label="다음 달" className="px-1">→</button>
            </div>
          </div>
          {monthSessions.length > 0 && (
            <HandCircle className="mt-1 shrink-0 rotate-[-4deg] !px-4 !py-2 text-ink">
              <span className="block text-center text-[19px] leading-[1.05]">
                훈련 {monthSessions.length}회
                {mt.g > 0 && (
                  <>
                    <br />
                    정답률 {Math.round((mt.c / mt.g) * 100)}%
                  </>
                )}
              </span>
            </HandCircle>
          )}
        </header>

        <div className="mt-4 grid grid-cols-7 border-b border-ink/25 px-1 pb-2">
          {EN_WEEKDAYS.map((w) => (
            <span key={w} className="text-center text-[14px] font-medium">{w}</span>
          ))}
        </div>

        {monthWeeks(view.y, view.m).map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 border-b border-ink/20 px-1 last:border-0">
            {week.map((d, di) => {
              if (!d) return <span key={di} />;
              const key = ymd(d);
              const ds = sessions.filter((s) => s.date === key);
              const dp = plans.filter((p) => p.date === key);
              const isSel = key === selected;
              const num = (
                <span className="font-sans text-[24px] font-bold leading-none tracking-[-0.03em] tabular-nums">{d.getDate()}</span>
              );
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  aria-label={`${d.getMonth() + 1}월 ${d.getDate()}일 기록 ${ds.length}개 일정 ${dp.length}개`}
                  aria-pressed={isSel}
                  className="flex min-h-[92px] flex-col items-center gap-1 pb-2 pt-3"
                >
                  {isSel ? (
                    <HandCircle className="-my-1 !px-2.5 !py-1.5 text-ink">{num}</HandCircle>
                  ) : (
                    <span className={key === t ? "marker px-1" : "px-1"}>{num}</span>
                  )}
                  {ds.length > 0 && <DayScores sessions={ds} />}
                  {dp.length > 0 && (
                    <span className="pen line-clamp-2 w-full break-all px-0.5 text-center text-[14px] leading-[0.95] text-ink">
                      <span className="marker">{dp[0].title}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </section>

      <section className="panel flex flex-col gap-5 bg-cream px-5 pb-6 pt-6">
        <header className="flex items-end justify-between">
          <h2 className="font-mono text-[28px] leading-none tracking-tight">
            {String(sel.getMonth() + 1).padStart(2, "0")}.{String(sel.getDate()).padStart(2, "0")}
          </h2>
          <span className="font-mono text-[13px]">[ {EN_DAY[sel.getDay()]} ]</span>
        </header>

        <div className="flex flex-col gap-2">
          <span className="label">[ records ]</span>
          {daySessions.length === 0 ? (
            <p className="font-mono text-[13px] text-muted">이 날 기록이 없어요.</p>
          ) : (
            <ul className="flex flex-col">
              {daySessions.map((s) => (
                <li key={s.id}>
                  <Link href={`/session/${s.id}`} className="flex items-center gap-3 border-b border-ink/15 py-2.5 active:opacity-60">
                    <span className="flex size-14 shrink-0 items-center justify-center bg-paper shadow-[0_1px_3px_rgba(0,0,0,0.18)]">
                      <MiniSheet session={s} size={4} />
                    </span>
                    <span className="flex-1 font-mono text-[13px]">{s.title || fileName(s)}</span>
                    <DayScoreText session={s} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-5 pt-1 font-mono text-[13px]">
            {([8, 6] as SetCount[]).map((n) => (
              <button key={n} type="button" onClick={() => start(n)}>
                [+] {n}SET 답안지
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="label">[ plans ]</span>
          {dayPlans.map((p) => (
            <div key={p.id} className="flex items-center gap-3 border-b border-ink/15 py-2">
              <span className="w-12 shrink-0 font-mono text-[13px] tabular-nums">{p.time || "종일"}</span>
              <span className="pen flex-1 text-[24px]">
                <span className="marker">{p.title}</span>
              </span>
              <button type="button" onClick={() => deletePlan(p.id)} aria-label={`${p.title} 일정 삭제`} className="font-mono text-xs text-muted">
                [×]
              </button>
            </div>
          ))}
          <form onSubmit={submitPlan} className="flex flex-wrap gap-2 pt-1">
            <input
              id="plan-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 모의대회, 팀 커핑"
              aria-label="일정 이름"
              maxLength={40}
              className={`${field} min-w-40 flex-1`}
            />
            <input id="plan-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="시간 (선택)" className={`${field} w-28 font-mono`} />
            <button type="submit" disabled={!title.trim()} className="rounded-xl bg-ink px-4 font-mono text-sm text-paper disabled:opacity-30">
              [+] 일정
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

/** 날짜 칸 안: 손글씨 점수 */
function DayScores({ sessions }: { sessions: Session[] }) {
  return (
    <span className="flex flex-col items-center">
      {sessions.slice(0, 2).map((s) => {
        const sc = score(s);
        const text = s.status === "answering" || sc.graded === 0 ? "풀이중" : `${sc.correct}/${sc.total}`;
        return (
          <span key={s.id} className="pen text-[17px] leading-[0.95]">
            {text}
          </span>
        );
      })}
      {sessions.length > 2 && <span className="pen text-[15px] text-muted">+{sessions.length - 2}</span>}
    </span>
  );
}

function DayScoreText({ session }: { session: Session }) {
  const sc = score(session);
  if (session.status === "answering") return <span className="font-mono text-[12px] text-muted">풀이 중</span>;
  return <span className="text-[22px] font-bold tracking-tight tabular-nums">{sc.correct}/{sc.total}</span>;
}
