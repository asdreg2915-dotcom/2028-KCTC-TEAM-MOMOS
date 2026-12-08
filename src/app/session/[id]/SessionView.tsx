"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import AnswerGrid from "@/components/AnswerGrid";
import BeanSet from "@/components/BeanSet";
import Icon from "@/components/Icon";
import Placement from "@/components/Placement";
import SetStrip from "@/components/SetStrip";
import ShareButtons from "@/components/ShareButtons";
import TopBar from "@/components/TopBar";
import { card, chip, field, primaryBtn, shellPlain, textBtn, TYPE } from "@/components/ui";
import { koDate } from "@/lib/calendar";
import { callText, clock, limitMs, parseClock, timeCalls } from "@/lib/rules";
import { score } from "@/lib/score";
import { BADGE_NAME, badges, pct } from "@/lib/stats";
import { cycleMark, deleteSession, patchSession, patchSet, setTime, skipTimer, startTimer, submitSession, useDb } from "@/lib/store";
import type { CupIndex, Session } from "@/lib/types";

export default function SessionView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const db = useDb();
  const [editTitle, setEditTitle] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sound, setSound] = useState(true);

  const session = db?.sessions.find((s) => s.id === id);
  const timer = useCountdown(session, sound);
  const author = db?.profiles.find((p) => p.id === session?.profileId)?.name ?? "";

  const beanNames = useMemo(() => {
    const names = new Set<string>();
    db?.sessions.forEach((s) => s.beans.forEach((b) => names.add(b)));
    return [...names].sort();
  }, [db]);

  if (!db) return null;
  if (!session) {
    return (
      <main className={shellPlain}>
        <TopBar back="/" title="기록 없음" />
        <p className="text-body text-sub">기록을 찾을 수 없습니다.</p>
        <Link href="/" className="text-body font-semibold text-accent">
          홈으로
        </Link>
      </main>
    );
  }

  const answering = session.status === "answering";
  const type = TYPE[session.setCount];
  const limit = limitMs(session.setCount);
  /** 처음 푸는 중일 때만 타이머 (다시 고치기는 시간 없이) */
  const fresh = answering && session.submittedAt === null && !session.untimed;
  const ready = fresh && session.startedAt === null;
  const running = fresh && session.startedAt !== null;
  const picked = session.sets.filter((s) => s.pick !== null).length;
  const sc = score(session);

  const onTap = (i: number, cup: CupIndex) => {
    if (answering) cycleMark(session.id, i, cup);
    else patchSet(session.id, i, { answer: session.sets[i].answer === cup ? null : cup });
  };

  const submit = () => {
    const missing = session.sets.length - picked;
    if (missing > 0 && !confirm(`O 표시가 없는 세트가 ${missing}개 있어요. 그대로 제출할까요?`)) return;
    submitSession(session.id, limit);
  };

  const reopen = () => {
    if (!confirm("답안을 다시 고칠까요? 채점 기록은 그대로 남아요.")) return;
    patchSession(session.id, (s) => ({ ...s, status: "answering" }));
  };

  const remove = () => {
    if (!confirm("이 기록을 삭제할까요?")) return;
    deleteSession(session.id);
    router.replace("/");
  };

  const menuItem = "flex min-h-12 w-full items-center px-4 text-left text-body";

  return (
    <main className={`${shellPlain} landscape:max-w-3xl`}>
      <TopBar
        back="/"
        title={session.title || `${session.setCount}세트`}
        right={
          <div className="relative">
            <button type="button" onClick={() => setMenu((v) => !v)} aria-label="더보기" aria-expanded={menu} className="-mr-3 flex size-12 items-center justify-center">
              <Icon name="more" />
            </button>
            {menu && (
              <div className="absolute right-0 top-12 z-20 w-56 overflow-hidden rounded-btn border border-line bg-raised py-1">
                <button type="button" className={menuItem} onClick={() => { setMenu(false); setEditTitle(true); }}>이름·날짜 수정</button>
                {!answering && <button type="button" className={menuItem} onClick={() => { setMenu(false); reopen(); }}>답안 다시 고치기</button>}
                <button type="button" className={`${menuItem} text-bad`} onClick={() => { setMenu(false); remove(); }}>기록 삭제</button>
              </div>
            )}
          </div>
        }
      />

      <div className="-mt-2 flex flex-wrap items-center gap-2 text-cap text-sub">
        <span className={`${chip} ${answering ? "text-accent" : sc.done ? "text-ok" : "text-warn"}`}>
          {ready ? "시작 전" : answering ? "풀이 중" : sc.done ? "채점 완료" : `채점 ${sc.graded}/${sc.total}`}
        </span>
        <span>{koDate(session.date)}</span>
        <span>· {author}</span>
      </div>

      {editTitle && (
        <section className={`${card} gap-2`}>
          <input
            autoFocus
            defaultValue={session.title}
            placeholder="훈련 이름 (예: 모의대회 1차)"
            onBlur={(e) => patchSession(session.id, (s) => ({ ...s, title: e.target.value.trim() }))}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            aria-label="훈련 이름"
            className={field}
          />
          <input
            type="date"
            defaultValue={session.date}
            onChange={(e) => e.target.value && patchSession(session.id, (s) => ({ ...s, date: e.target.value }))}
            aria-label="날짜"
            className={field}
          />
          <button type="button" onClick={() => setEditTitle(false)} className="min-h-11 text-body font-semibold text-accent">
            완료
          </button>
        </section>
      )}

      {ready && (
        <section className="flex flex-1 flex-col items-center justify-center gap-6 py-6 text-center" aria-label="시작">
          <p className={`text-cap font-bold ${type.text}`}>
            {type.name} 규격 · {session.setCount}세트 {session.setCount * 3}잔
          </p>
          <p className="num-x text-clock" aria-label={`제한 시간 ${session.setCount}분`}>
            {clock(limit)}
          </p>
          <p className="text-body text-sub">
            시간 알림 {timeCalls(session.setCount).map((c) => (c >= 60 ? `${c / 60}분` : `${c}초`)).join(" · ")} 전
            <br />
            제출이 곧 &quot;타임&quot;. 그 순간 시간이 멈추고 기록돼요.
          </p>
          <button
            type="button"
            onClick={() => {
              timer.unlock();
              startTimer(session.id);
            }}
            className="flex size-36 items-center justify-center rounded-full bg-accent text-title font-bold text-on-accent active:scale-95"
          >
            시작
          </button>
          <div className="flex items-center gap-2">
            <SoundToggle on={sound} onChange={setSound} />
            <button type="button" onClick={() => skipTimer(session.id)} className={`${textBtn} px-2 text-sub`}>
              타이머 없이 기록
            </button>
          </div>
        </section>
      )}

      {running && (
        <section className="sticky top-0 z-10 -mx-4 flex flex-col gap-2 bg-bg px-4 pb-3 pt-2" aria-label="타이머">
          <div className="flex min-h-11 items-center justify-between gap-2">
            <span className={`text-cap font-bold ${type.text}`}>남은 시간 · {session.setCount}세트</span>
            <span className="flex-1 text-center text-body font-bold text-accent" role="status" aria-live="assertive">
              {timer.call}
            </span>
            <SoundToggle on={sound} onChange={setSound} />
          </div>
          <p className="num-x text-center text-clock" role="timer" aria-label={`남은 시간 ${clock(timer.remaining)}`}>
            {clock(timer.remaining + 999)}
          </p>
          <div className="h-1 overflow-hidden rounded-full bg-raised" aria-hidden>
            <div className="h-full rounded-full bg-accent" style={{ width: `${(timer.remaining / limit) * 100}%` }} />
          </div>
        </section>
      )}

      {!answering && <Result session={session} all={db.sessions} limit={limit} />}

      {!ready && (
      <section className={`${card} gap-3`} aria-label="답안지">
        <div className="flex items-center justify-between">
          <h2 className="label">답안지</h2>
          <span className="text-cap text-sub">{answering ? `O ${picked}/${session.setCount}` : `${session.setCount * 3}잔`}</span>
        </div>
        <AnswerGrid sets={session.sets} mode={answering ? "answer" : "grade"} onTap={onTap} />
        <p className="text-cap text-sub">
          {answering
            ? "누를 때마다 O → X → △ → 빈칸. O가 내 답, 세트마다 하나."
            : "다 같이 정답 컵을 짚을 때 그 칸을 눌러 채점. 초록 테두리 맞힘, 빨강 테두리 틀린 O, 초록 점선 정답 위치."}
        </p>
      </section>
      )}

      {answering ? (
        !ready && (
          <button type="button" onClick={submit} className={`${primaryBtn} portrait:sticky portrait:bottom-4`}>
            {running ? "타임 · 제출" : "제출"} <span className="font-semibold opacity-70">O {picked}/{session.setCount}</span>
          </button>
        )
      ) : (
        <>
          {sc.done && <Placement session={session} correct={sc.correct} />}

          <BeanSet beans={session.beans} suggestions={beanNames} onChange={(beans) => patchSession(session.id, (s) => ({ ...s, beans }))} />

          <section className={`${card} gap-2`}>
            <h2 className="label">복기 노트</h2>
            <textarea
              value={session.note}
              onChange={(e) => patchSession(session.id, (s) => ({ ...s, note: e.target.value }))}
              rows={6}
              placeholder="헷갈린 세트, 놓친 향미, 다음에 시도할 것"
              aria-label="복기 노트"
              className={`${field} resize-none py-3`}
            />
            <span className="text-cap text-sub">입력하는 대로 이 기기에 저장돼요.</span>
          </section>

          <ShareButtons session={session} author={author} />
        </>
      )}
    </main>
  );
}

/**
 * 카운트다운: 시작 시각은 저장돼 있어서 새로고침해도 이어진다.
 * 대회 타임키퍼처럼 남은 시간을 알리고(화면 + 진동 + 음성), 0이 되면 제한 시간으로 자동 제출.
 */
function useCountdown(session: Session | undefined, sound: boolean) {
  const running = !!session && session.status === "answering" && session.submittedAt === null && !session.untimed && session.startedAt !== null;
  const limit = session ? limitMs(session.setCount) : 0;
  const [now, setNow] = useState(0);
  const [call, setCall] = useState("");
  const fired = useRef<Set<number> | null>(null);

  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 200);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [running]);

  // 풀이 중에는 화면이 꺼지지 않게
  useEffect(() => {
    if (!running || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    navigator.wakeLock.request("screen").then((l) => (lock = l), () => {});
    return () => {
      lock?.release().catch(() => {});
    };
  }, [running]);

  const remaining = running && now ? Math.max(0, limit - (now - session!.startedAt!)) : limit;

  useEffect(() => {
    if (!running || !now || !session) return;
    const left = Math.ceil(remaining / 1000);
    const calls = timeCalls(session.setCount);
    // 처음 그릴 때 이미 지난 알림은 다시 울리지 않는다 (새로고침)
    if (!fired.current) fired.current = new Set(calls.filter((c) => left < c));
    if (remaining <= 0) {
      announce("타임 종료", sound);
      submitSession(session.id, limit);
      return;
    }
    const due = calls.find((c) => left <= c && !fired.current!.has(c));
    if (due === undefined) return;
    fired.current.add(due);
    const text = callText(due);
    announce(text, sound);
    const show = setTimeout(() => setCall(text), 0);
    const hide = setTimeout(() => setCall(""), 4000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [running, now, remaining, session, limit, sound]);

  /** 시작 버튼을 누를 때 음성을 깨워 둔다 (iOS는 사용자 동작 안에서만 소리가 난다) */
  const unlock = () => {
    if (sound && "speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(""));
  };

  return { remaining, call, unlock };
}

function announce(text: string, sound: boolean) {
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(300);
  if (!sound || !("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ko-KR";
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function SoundToggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={on}
      aria-label={on ? "음성 알림 켜짐" : "음성 알림 꺼짐"}
      className={`${textBtn} rounded-full bg-raised ${on ? "text-text" : "text-sub"}`}
    >
      <Icon name={on ? "sound" : "mute"} className="size-5" />
    </button>
  );
}

/** 결과 요약 (러닝 앱 활동 상세 관례): 큰 기울임 점수 → 세로줄 지표 → 배지 → 세트 띠 */
function Result({ session, all, limit }: { session: Session; all: Session[]; limit: number }) {
  const sc = score(session);
  const type = TYPE[session.setCount];
  const earned = badges(session, all);
  return (
    <section className="flex flex-col gap-4 py-2" aria-label="결과">
      <div className="flex items-end gap-3">
        <p className="num-x text-hero">
          {sc.correct}
          <span className="text-sub">/{sc.total}</span>
        </p>
        <p className="pb-1 text-body text-sub">
          세트 맞힘
          <span className={`block text-cap font-bold ${type.text}`}>{type.name} 규격</span>
        </p>
      </div>
      <dl className="grid grid-cols-3 divide-x divide-line">
        <div className="pr-3">
          <dt className="text-cap text-sub">정답률</dt>
          <dd className="num flex h-11 items-center text-title">{sc.graded ? `${pct(sc.correct, sc.graded)}%` : "—"}</dd>
        </div>
        <TimeField key={session.timeMs ?? "none"} timeMs={session.timeMs} onSave={(ms) => setTime(session.id, ms)} />
        <div className="px-3">
          <dt className="text-cap text-sub">남긴 시간</dt>
          <dd className="num flex h-11 items-center text-title">{session.timeMs === null ? "—" : clock(Math.max(0, limit - session.timeMs))}</dd>
        </div>
      </dl>
      {earned.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {earned.map((b) => (
            <li key={b} className={`${chip} text-accent`}>
              <Icon name={b === "perfect" ? "medal" : "trophy"} className="size-4" /> {BADGE_NAME[b]}
            </li>
          ))}
        </ul>
      )}
      <SetStrip session={session} />
    </section>
  );
}

/** 기록 시간: 타이머가 적고, 틀렸으면 m:ss로 고친다 */
function TimeField({ timeMs, onSave }: { timeMs: number | null; onSave: (ms: number | null) => void }) {
  const [text, setText] = useState(timeMs === null ? "" : clock(timeMs));
  const [bad, setBad] = useState(false);
  return (
    <div className="px-3">
      <dt className="text-cap text-sub">
        <label htmlFor="time-input">시간</label>
      </dt>
      <dd>
        <input
          id="time-input"
          inputMode="numeric"
          value={text}
          placeholder="m:ss"
          onChange={(e) => {
            setText(e.target.value);
            setBad(false);
          }}
          onBlur={() => {
            if (!text.trim()) return onSave(null);
            const ms = parseClock(text);
            if (ms === null) return setBad(true);
            onSave(ms);
          }}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          aria-invalid={bad}
          aria-describedby="time-help"
          className={`num -ml-1 h-11 w-full rounded-cell border bg-transparent px-1 text-title text-text placeholder:text-sub focus:bg-raised focus:outline-none ${bad ? "border-bad" : "border-transparent focus:border-accent"}`}
        />
        <span id="time-help" className={`block text-cap ${bad ? "text-bad" : "text-sub"}`}>
          {bad ? "예: 3:12" : "눌러서 고치기"}
        </span>
      </dd>
    </div>
  );
}
