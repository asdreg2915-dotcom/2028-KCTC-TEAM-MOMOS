"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";
import PlanForm from "@/components/PlanForm";
import PlanList, { unanswered, visiblePlans } from "@/components/PlanList";
import TabBar from "@/components/TabBar";
import TopBar from "@/components/TopBar";
import { cardBase, secondaryBtn, shell, textBtn, TYPE } from "@/components/ui";
import { koDate, monthWeeks } from "@/lib/calendar";
import { idle } from "@/lib/idle";
import { useNow } from "@/components/room/useNow";
import { accuracy } from "@/lib/stats";
import { activeProfile, createSession, parseYmd, today, useDb } from "@/lib/store";
import type { SetCount } from "@/lib/types";
import MonthGrid from "./MonthGrid";
import SessionRow from "./SessionRow";

/** ?d= 가 바뀌면 (다른 날짜 링크로 이동) 처음 상태부터 다시 */
export default function CalendarView() {
  const params = useSearchParams();
  return <CalendarBody key={params.get("d") ?? ""} />;
}

function CalendarBody() {
  const db = useDb();
  const router = useRouter();
  const params = useSearchParams();
  const initial = /^\d{4}-\d{2}-\d{2}$/.test(params.get("d") ?? "") ? params.get("d")! : today();

  const now = useNow();
  const [selected, setSelectedRaw] = useState(initial);
  const [adding, setAdding] = useState(false);
  const setSelected = (d: string) => {
    setSelectedRaw(d);
    setAdding(false);
  };
  const [view, setView] = useState(() => {
    const d = parseYmd(initial);
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  if (!db)
    return (
      <main className={shell} aria-busy>
        <TopBar title="캘린더" />
        <TabBar />
      </main>
    );
  const me = activeProfile(db);
  if (!me) {
    return (
      <main className={shell}>
        <TopBar title="캘린더" />
        <p className="text-body text-sub">홈에서 프로필을 먼저 만들어 주세요.</p>
        <TabBar />
      </main>
    );
  }

  const sessions = db.sessions.filter((s) => s.profileId === me.id && !idle(s, now));
  const plans = visiblePlans(db, me);
  const pending = unanswered(db, me, today());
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
  const monthAcc = accuracy(monthSessions);
  const trainedDays = new Set(monthSessions.map((s) => s.date)).size;

  const daySessions = sessions.filter((s) => s.date === selected);

  const start = (n: SetCount) => {
    const s = createSession({ profileId: me.id, title: "", date: selected, setCount: n });
    router.push(`/session/${s.id}`);
  };
  const hasPlans = plans.some((p) => p.date === selected);

  return (
    <main className={shell}>
      <TopBar
        title="캘린더"
        right={
          <button type="button" onClick={goToday} className={`${textBtn} -mr-2 px-2 text-accent`}>
            오늘
          </button>
        }
      />

      {pending.length > 0 && (
        <button
          type="button"
          onClick={() => {
            const d = parseYmd(pending[0].date);
            setView({ y: d.getFullYear(), m: d.getMonth() });
            setSelected(pending[0].date);
          }}
          className="flex min-h-12 items-center gap-3 rounded-card bg-accent px-4 text-left text-body font-semibold text-on-accent active:opacity-80"
        >
          <Icon name="bell" className="size-5 shrink-0" />
          <span className="flex-1">참석 여부를 아직 안 정한 팀 일정 {pending.length}개</span>
          <Icon name="next" className="size-5" />
        </button>
      )}

      {/* 1) 달 + 달력 한 장 */}
      <section className={`${cardBase} gap-3`} aria-label="달력">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="num text-title">
              {view.y}. {String(view.m + 1).padStart(2, "0")}
            </h2>
            <p className="text-cap text-sub">
              훈련 {trainedDays}일 · 세션 {monthSessions.length}개{monthAcc.rate === null ? "" : ` · 정답률 ${monthAcc.rate}%`}
            </p>
          </div>
          <div className="-mr-3 flex">
            <button type="button" onClick={() => move(-1)} aria-label="이전 달" className={textBtn}>
              <Icon name="back" />
            </button>
            <button type="button" onClick={() => move(1)} aria-label="다음 달" className={textBtn}>
              <Icon name="back" className="size-6 rotate-180" />
            </button>
          </div>
        </div>
        <MonthGrid
          weeks={monthWeeks(view.y, view.m)}
          today={t}
          selected={selected}
          onSelect={setSelected}
          count={(d) => monthSessions.filter((s) => s.date === d).length}
          hasPlan={(d) => plans.some((p) => p.date === d)}
        />
      </section>

      {/* 2) 고른 날: 일정 → 기록 → 시작 */}
      <section className={`${cardBase} gap-3`} aria-label={`${koDate(selected)} 하루`}>
        <div className="flex min-h-11 items-center justify-between gap-2">
          <h2 className="text-lead font-bold">
            {koDate(selected)}
            {selected === t && <span className="ml-2 text-cap font-semibold text-sub">오늘</span>}
          </h2>
          {!adding && (
            <button type="button" onClick={() => setAdding(true)} className={`${textBtn} -mr-2 gap-1 px-2 whitespace-nowrap`}>
              <Icon name="plus" className="size-5" /> 일정
            </button>
          )}
        </div>
        {adding && <PlanForm me={me} date={selected} onDone={() => setAdding(false)} />}
        {hasPlans && <PlanList db={db} me={me} date={selected} />}
        {daySessions.length > 0 && (
          <ul className={`flex flex-col ${hasPlans ? "border-t border-line" : ""}`} aria-label="기록">
            {daySessions.map((s) => (
              <SessionRow key={s.id} session={s} />
            ))}
          </ul>
        )}
        {!hasPlans && !daySessions.length && !adding && <p className="text-body text-sub">일정과 기록이 없어요.</p>}
        <div className="grid grid-cols-2 gap-2">
          {([8, 6] as SetCount[]).map((n) => (
            <button key={n} type="button" onClick={() => start(n)} className={`${secondaryBtn} whitespace-nowrap`}>
              <Icon name="plus" className={`size-5 ${TYPE[n].text}`} /> {n}세트 기록
            </button>
          ))}
        </div>
      </section>

      <TabBar />
    </main>
  );
}
