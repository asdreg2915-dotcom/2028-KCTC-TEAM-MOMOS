"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";
import SessionCard from "@/components/SessionCard";
import TabBar from "@/components/TabBar";
import TopBar from "@/components/TopBar";
import { card, field, KO_WEEK, metrics, secondaryBtn, shell, smallPrimaryBtn, textBtn, TYPE } from "@/components/ui";
import { koDate, monthWeeks } from "@/lib/calendar";
import { accuracy } from "@/lib/stats";
import { activeProfile, addPlan, createSession, deletePlan, parseYmd, today, useDb, ymd } from "@/lib/store";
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

  const [selected, setSelected] = useState(initial);
  const [view, setView] = useState(() => {
    const d = parseYmd(initial);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");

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

  const sessions = db.sessions.filter((s) => s.profileId === me.id);
  const plans = db.plans.filter((p) => p.profileId === me.id).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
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
      <TopBar
        title="캘린더"
        right={
          <button type="button" onClick={goToday} className={`${textBtn} -mr-2 px-2 text-accent`}>
            오늘
          </button>
        }
      />

      <section className={card}>
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => move(-1)} aria-label="이전 달" className={`${textBtn} -ml-3`}>
            <Icon name="back" />
          </button>
          <h2 className="num-x text-stat">
            {view.y}. {view.m + 1}
          </h2>
          <button type="button" onClick={() => move(1)} aria-label="다음 달" className={`${textBtn} -mr-3`}>
            <Icon name="back" className="size-6 rotate-180" />
          </button>
        </div>

        <dl className={`${metrics} border-y border-line py-3`}>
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

        <div>
          <div className="grid grid-cols-7 pb-1">
            {KO_WEEK.map((w) => (
              <span key={w} className="text-center text-cap text-sub">
                {w}
              </span>
            ))}
          </div>
          {monthWeeks(view.y, view.m).map((week, wi) => (
            <div key={wi} className="grid grid-cols-7 gap-1 py-0.5">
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
                    className={`relative flex aspect-square min-h-11 flex-col items-center justify-center rounded-cell ${HEAT[Math.min(n, 3)] || "bg-raised"} ${isSel ? "ring-2 ring-text" : ""}`}
                  >
                    <span className={`num text-lead ${key === t ? "underline decoration-2 underline-offset-4" : ""}`}>{d.getDate()}</span>
                    {hasPlan && <span className="absolute bottom-1 size-1 rounded-full bg-current" aria-hidden />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 text-cap text-sub" aria-hidden>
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

      <h2 className="mt-2 text-lead font-bold">{koDate(selected)}</h2>

      {daySessions.map((s) => (
        <SessionCard key={s.id} session={s} />
      ))}
      <div className="grid grid-cols-2 gap-2">
        {([8, 6] as SetCount[]).map((n) => (
          <button key={n} type="button" onClick={() => start(n)} className={secondaryBtn}>
            <Icon name="plus" className={`size-5 ${TYPE[n].text}`} /> {n}세트 답안지
          </button>
        ))}
      </div>

      <section className={card} aria-label="일정">
        <h3 className="label">일정</h3>
        {dayPlans.length === 0 && <p className="text-body text-sub">이 날 일정이 없어요.</p>}
        {dayPlans.length > 0 && (
          <ul className="flex flex-col">
            {dayPlans.map((p) => (
              <li key={p.id} className="flex min-h-12 items-center gap-3 border-t border-line first:border-0">
                <span className="num w-14 shrink-0 text-lead text-accent">{p.time || "종일"}</span>
                <span className="flex-1 text-body font-semibold">{p.title}</span>
                <button type="button" onClick={() => deletePlan(p.id)} aria-label={`${p.title} 일정 삭제`} className={`${textBtn} -mr-3 text-sub`}>
                  <Icon name="x" className="size-5" />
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
            placeholder="예: 모의대회, 팀 커핑"
            aria-label="일정 이름"
            maxLength={40}
            className={`${field} min-w-40 flex-1`}
          />
          <input id="plan-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="시간 (선택)" className={`${field} w-28`} />
          <button type="submit" disabled={!title.trim()} className={smallPrimaryBtn}>
            추가
          </button>
        </form>
      </section>

      <TabBar />
    </main>
  );
}
