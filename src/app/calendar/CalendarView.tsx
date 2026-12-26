"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";
import PlanForm from "@/components/PlanForm";
import PlanList, { unanswered, visiblePlans } from "@/components/PlanList";
import SessionCard from "@/components/SessionCard";
import TabBar from "@/components/TabBar";
import TopBar from "@/components/TopBar";
import { card, cardBase, KO_WEEK, metrics, secondaryBtn, shell, textBtn, TYPE } from "@/components/ui";
import { koDate, monthWeeks } from "@/lib/calendar";
import { idle } from "@/lib/idle";
import { useNow } from "@/components/room/useNow";
import { accuracy } from "@/lib/stats";
import { activeProfile, createSession, parseYmd, today, useDb, ymd } from "@/lib/store";
import type { SetCount } from "@/lib/types";

/** 하루 세션 수 → 칸 색 (한 색, 많을수록 진하게) */
const HEAT = ["", "bg-accent/30", "bg-accent/60 text-on-accent", "bg-accent text-on-accent"];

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


  const dayPlans = plans.filter((p) => p.date === selected).length;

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

      {/* 1) 달 고르기 + 그 달 요약 */}
      <div className="flex items-center justify-between">
        <h2 className="num-x text-stat">
          {view.y}. {String(view.m + 1).padStart(2, "0")}
        </h2>
        <div className="-mr-3 flex">
          <button type="button" onClick={() => move(-1)} aria-label="이전 달" className={textBtn}>
            <Icon name="back" />
          </button>
          <button type="button" onClick={() => move(1)} aria-label="다음 달" className={textBtn}>
            <Icon name="back" className="size-6 rotate-180" />
          </button>
        </div>
      </div>
      <dl className={`${card} ${metrics}`}>
        <div>
          <dt className="label">훈련일</dt>
          <dd className="num text-stat">{trainedDays}</dd>
        </div>
        <div>
          <dt className="label">세션</dt>
          <dd className="num text-stat">{monthSessions.length}</dd>
        </div>
        <div>
          <dt className="label">정답률</dt>
          <dd className="num text-stat">{monthAcc.rate === null ? "—" : `${monthAcc.rate}%`}</dd>
        </div>
      </dl>

      {/* 2) 달력 */}
      <section className={`${cardBase} gap-2`} aria-label="달력">
        <div className="grid grid-cols-7">
          {KO_WEEK.map((w) => (
            <span key={w} className="text-center text-cap text-sub">
              {w}
            </span>
          ))}
        </div>
        {monthWeeks(view.y, view.m).map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 gap-1">
            {week.map((d, di) => {
              if (!d) return <span key={di} />;
              const key = ymd(d);
              const n = sessions.filter((s) => s.date === key).length;
              const hasPlan = plans.some((p) => p.date === key);
              const isSel = key === selected;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  aria-label={`${d.getMonth() + 1}월 ${d.getDate()}일 기록 ${n}개${hasPlan ? " 일정 있음" : ""}`}
                  aria-pressed={isSel}
                  className={`relative flex aspect-square min-h-11 flex-col items-center justify-center rounded-cell ${HEAT[Math.min(n, 3)] || "bg-raised"} ${isSel ? "ring-2 ring-text ring-offset-2 ring-offset-surface" : ""}`}
                >
                  <span className={`num text-lead ${key === t ? "underline decoration-2 underline-offset-4" : ""}`}>{d.getDate()}</span>
                  {hasPlan && <span className="absolute bottom-1 size-1 rounded-full bg-current" aria-hidden />}
                </button>
              );
            })}
          </div>
        ))}
        <div className="mt-1 flex flex-wrap items-center gap-3 text-cap text-sub" aria-hidden>
          <span>세션 수</span>
          {[1, 2, 3].map((n) => (
            <span key={n} className="flex items-center gap-1">
              <i className={`block size-3 rounded-mark ${HEAT[n].split(" ")[0]}`} />
              {n === 3 ? "3+" : n}
            </span>
          ))}
          <span className="flex items-center gap-1">
            <i className="block size-1 rounded-full bg-sub" /> 일정
          </span>
        </div>
      </section>

      {/* 3) 고른 날 한 장: 일정 → 기록 → 시작 */}
      <section className={`${cardBase} gap-4`} aria-label={`${koDate(selected)} 하루`}>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-title font-bold">{koDate(selected)}</h2>
          <span className="whitespace-nowrap text-cap text-sub">
            {selected === t ? "오늘 · " : ""}일정 {dayPlans} · 기록 {daySessions.length}
          </span>
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <div className="flex items-center justify-between">
            <h3 className="label">일정</h3>
            {!adding && (
              <button type="button" onClick={() => setAdding(true)} className={`${textBtn} gap-1 px-2 text-accent`}>
                <Icon name="plus" className="size-5" /> 일정 추가
              </button>
            )}
          </div>
          <PlanList db={db} me={me} date={selected} />
          {adding && <PlanForm me={me} date={selected} onDone={() => setAdding(false)} />}
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <h3 className="label">기록</h3>
          {daySessions.length ? daySessions.map((s) => (
              <div key={s.id} className="rounded-card border border-line">
                <SessionCard session={s} />
              </div>
            )) : <p className="text-body text-sub">이 날 기록이 없어요.</p>}
          <div className="flex flex-wrap gap-2">
            {([8, 6] as SetCount[]).map((n) => (
              <button key={n} type="button" onClick={() => start(n)} className={`${secondaryBtn} min-w-36 flex-1 whitespace-nowrap`}>
                <Icon name="plus" className={`size-5 ${TYPE[n].text}`} /> {n}세트 기록
              </button>
            ))}
          </div>
        </div>
      </section>

      <TabBar />
    </main>
  );
}
