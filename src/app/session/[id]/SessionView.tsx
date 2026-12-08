"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import BeanSet from "@/components/BeanSet";
import { Bubble, Notch, Track } from "@/components/bits";
import CupGrid from "@/components/CupGrid";
import IconTile from "@/components/IconTile";
import Placement from "@/components/Placement";
import ShareButtons from "@/components/ShareButtons";
import { field, panel, primaryBtn, shell, topLabel } from "@/components/ui";
import { callText, clock, limitMs, timeCalls } from "@/lib/rules";
import { score } from "@/lib/score";
import { cycleMark, deleteSession, patchSession, patchSet, startTimer, submitSession, useDb } from "@/lib/store";
import type { CupIndex } from "@/lib/types";

/** 타이머가 도는 동안 250ms마다 현재 시각 */
function useNow(running: boolean) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [running]);
  return now;
}

export default function SessionView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const db = useDb();
  const [editTitle, setEditTitle] = useState(false);
  const [menu, setMenu] = useState(false);
  const [call, setCall] = useState("");
  const fired = useRef(new Set<number>());

  const session = db?.sessions.find((s) => s.id === id);
  const author = db?.profiles.find((p) => p.id === session?.profileId)?.name ?? "";
  const answering = session?.status === "answering";
  const running = Boolean(answering && session?.startedAt);
  const now = useNow(running);

  const beanNames = useMemo(() => {
    const names = new Set<string>();
    db?.sessions.forEach((s) => s.beans.forEach((b) => names.add(b)));
    return [...names].sort();
  }, [db]);

  // 타임키퍼 알림: 남은 시간이 알림 지점을 지나면 한 번씩
  const limit = session ? limitMs(session.setCount) : 0;
  const elapsed = running && now ? Math.min(now - session!.startedAt!, limit) : 0;
  const remainingSec = Math.ceil((limit - elapsed) / 1000);
  useEffect(() => {
    if (!running || !session) return;
    const due = timeCalls(session.setCount).find((s) => remainingSec <= s && !fired.current.has(s));
    if (due === undefined) return;
    timeCalls(session.setCount)
      .filter((s) => s >= due)
      .forEach((s) => fired.current.add(s));
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(200);
    const show = setTimeout(() => setCall(callText(due)), 0);
    const hide = setTimeout(() => setCall(""), 3000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [remainingSec, running, session]);

  if (!db) return null;
  if (!session) {
    return (
      <main className={shell}>
        <IconTile icon="back" href="/" label="뒤로" />
        <p className="px-1 font-mono text-cap text-frame-muted">기록을 찾을 수 없습니다.</p>
        <Link href="/" className="font-mono text-cap underline">
          홈으로
        </Link>
      </main>
    );
  }

  const picked = session.sets.filter((s) => s.pick !== null).length;
  const sc = score(session);
  const timeUp = running && elapsed >= limit;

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
    if (!confirm("답안을 다시 고칠까요? 기록 시간과 채점은 그대로 남아요.")) return;
    patchSession(session.id, (s) => ({ ...s, status: "answering" }));
  };

  const remove = () => {
    if (!confirm("이 기록을 삭제할까요?")) return;
    deleteSession(session.id);
    router.replace("/");
  };

  const code = `${session.setCount}SET-${session.date.slice(5).replace("-", "")}`;
  const progress = answering
    ? running
      ? elapsed / limit
      : picked / session.setCount
    : sc.graded / sc.total;
  const shownTime = answering ? (running ? clock(elapsed) : "0:00") : session.timeMs !== null ? clock(session.timeMs) : "—";

  return (
    <main className={`${shell} landscape:max-w-3xl`}>
      <div className="relative flex items-center justify-between">
        <IconTile icon="back" href="/" label="뒤로" />
        <span className={topLabel}>{author}</span>
        <IconTile icon="more" onClick={() => setMenu((v) => !v)} label="더보기" />
        {menu && (
          <Bubble className="absolute right-0 top-14 z-20 flex w-60 flex-col items-start">
            <button type="button" className="min-h-11 text-body" onClick={() => { setMenu(false); setEditTitle(true); }}>이름·날짜 수정</button>
            {!answering && <button type="button" className="min-h-11 text-body" onClick={() => { setMenu(false); reopen(); }}>답안 다시 고치기</button>}
            <button type="button" className="min-h-11 text-body text-bad" onClick={() => { setMenu(false); remove(); }}>기록 삭제</button>
          </Bubble>
        )}
      </div>

      <section className={`${panel} gap-4 bg-fog`}>
        {editTitle ? (
          <div className="flex flex-wrap gap-2">
            <input
              autoFocus
              defaultValue={session.title}
              placeholder="훈련 이름"
              onBlur={(e) => {
                patchSession(session.id, (s) => ({ ...s, title: e.target.value.trim() }));
                setEditTitle(false);
              }}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              className={`${field} flex-1 font-mono`}
            />
            <input
              type="date"
              defaultValue={session.date}
              onChange={(e) => e.target.value && patchSession(session.id, (s) => ({ ...s, date: e.target.value }))}
              className={`${field} font-mono`}
            />
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-mono text-title">{session.title || code}</h1>
            {!answering && (
              <span className="shrink-0 text-display font-bold tabular-nums">
                {sc.correct}
                <span className="text-lead font-medium text-muted">/{sc.total}</span>
              </span>
            )}
          </div>
        )}

        <div className="flex items-end justify-between gap-3">
          <span className="font-mono text-cap">
            [ {answering ? (running ? (timeUp ? "시간 종료" : "타이머") : "풀이 전") : sc.done ? "채점 완료" : "채점 중"} ]
          </span>
          <span className={`font-mono text-title tabular-nums ${timeUp ? "text-bad" : ""}`} aria-label="기록 시간">
            {shownTime}
            <span className="text-cap text-muted"> / {clock(limit)}</span>
          </span>
        </div>
        <Track value={progress} />
        <p className="font-mono text-cap" aria-live="polite">
          {(running && call) ||
            (answering
              ? running
                ? timeUp
                  ? "제한 시간이 지났어요. 바로 제출하세요."
                  : "다 골랐으면 손 들고 \"타임\" — 아래 버튼."
                : "컵을 누를 때마다 O → X → △ → 빈칸. O가 내 답. 시작을 누르면 대회처럼 시간을 잽니다."
              : "다같이 정답 컵을 짚을 때 그 컵을 눌러 채점. 초록 테두리 맞힘, 빨강 틀린 O, 점선 정답 위치.")}
        </p>
        <Notch pad={20} />
        <div className="flex justify-between font-mono text-cap">
          <span>{answering ? `O ${picked}/${session.setCount}` : `채점 ${sc.graded}/${sc.total}`}</span>
          <span>{session.setCount * 3} CUPS · {session.setCount}분</span>
        </div>
      </section>

      <CupGrid sets={session.sets} mode={answering ? "answer" : "grade"} onTap={onTap} />

      {answering ? (
        <div className="flex flex-col gap-2 portrait:sticky portrait:bottom-4">
          {running ? (
            <button type="button" onClick={submit} className={primaryBtn}>
              타임 · 제출 (O {picked}/{session.setCount})
            </button>
          ) : (
            <>
              <button type="button" onClick={() => startTimer(session.id)} className={primaryBtn.replace("bg-frame-ink", "bg-accent")}>
                시작 · {session.setCount}분 타이머
              </button>
              <button type="button" onClick={submit} className="min-h-11 font-mono text-cap text-frame-muted">
                시간 없이 제출하기
              </button>
            </>
          )}
        </div>
      ) : (
        <>
          {sc.done && <Placement session={session} correct={sc.correct} />}

          <BeanSet
            beans={session.beans}
            suggestions={beanNames}
            onChange={(beans) => patchSession(session.id, (s) => ({ ...s, beans }))}
          />

          <section className={`${panel} gap-3 bg-cream`}>
            <div className="flex items-baseline justify-between">
              <h2 className="text-title font-bold">note</h2>
              <span className="label">[ 복기 노트 ]</span>
            </div>
            <textarea
              value={session.note}
              onChange={(e) => patchSession(session.id, (s) => ({ ...s, note: e.target.value }))}
              rows={7}
              placeholder="헷갈린 세트, 놓친 향미, 다음에 시도할 것"
              className="ruled w-full resize-none font-mono text-cap leading-7 text-ink placeholder:text-muted focus:outline-none"
            />
            <span className="font-mono text-cap text-muted">입력하는 대로 이 기기에 저장</span>
          </section>

          <ShareButtons session={session} author={author} />
        </>
      )}
    </main>
  );
}
