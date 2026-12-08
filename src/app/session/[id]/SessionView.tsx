"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import AnswerGrid from "@/components/AnswerGrid";
import BeanSet from "@/components/BeanSet";
import Icon from "@/components/Icon";
import Placement from "@/components/Placement";
import SetStrip from "@/components/SetStrip";
import ShareButtons from "@/components/ShareButtons";
import TopBar from "@/components/TopBar";
import { card, chip, field, primaryBtn, shellPlain } from "@/components/ui";
import { koDate } from "@/lib/calendar";
import { clock, parseClock } from "@/lib/rules";
import { score } from "@/lib/score";
import { pct } from "@/lib/stats";
import { cycleMark, deleteSession, patchSession, patchSet, setTime, submitSession, useDb } from "@/lib/store";
import type { CupIndex } from "@/lib/types";

export default function SessionView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const db = useDb();
  const [editTitle, setEditTitle] = useState(false);
  const [menu, setMenu] = useState(false);

  const session = db?.sessions.find((s) => s.id === id);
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
  const picked = session.sets.filter((s) => s.pick !== null).length;
  const sc = score(session);

  const onTap = (i: number, cup: CupIndex) => {
    if (answering) cycleMark(session.id, i, cup);
    else patchSet(session.id, i, { answer: session.sets[i].answer === cup ? null : cup });
  };

  const submit = () => {
    const missing = session.sets.length - picked;
    if (missing > 0 && !confirm(`O 표시가 없는 세트가 ${missing}개 있어요. 그대로 제출할까요?`)) return;
    submitSession(session.id);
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
          {answering ? "풀이 중" : sc.done ? "채점 완료" : `채점 ${sc.graded}/${sc.total}`}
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

      {!answering && (
        <section className={card} aria-label="결과">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="label">점수</h2>
              <p className="num text-hero">
                {sc.correct}
                <span className="text-stat text-sub">/{sc.total}</span>
              </p>
            </div>
            <dl className="flex gap-5 text-right">
              <div>
                <dt className="label">정답률</dt>
                <dd className="num text-stat">{sc.graded ? `${pct(sc.correct, sc.graded)}%` : "—"}</dd>
              </div>
              <TimeField key={session.timeMs ?? "none"} timeMs={session.timeMs} onSave={(ms) => setTime(session.id, ms)} />
            </dl>
          </div>
          <SetStrip session={session} />
        </section>
      )}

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

      {answering ? (
        <button type="button" onClick={submit} className={`${primaryBtn} portrait:sticky portrait:bottom-4`}>
          제출 · O {picked}/{session.setCount}
        </button>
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

/** 실물 타이머로 잰 시간을 m:ss로 적는다 (선택) */
function TimeField({ timeMs, onSave }: { timeMs: number | null; onSave: (ms: number | null) => void }) {
  const [text, setText] = useState(timeMs === null ? "" : clock(timeMs));
  const [bad, setBad] = useState(false);
  return (
    <div>
      <dt className="label">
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
          className={`num h-11 w-20 rounded-cell border bg-raised text-right text-stat text-text placeholder:text-sub focus:outline-none ${bad ? "border-bad" : "border-line focus:border-accent"}`}
        />
        <span id="time-help" className={`block text-cap ${bad ? "text-bad" : "text-sub"}`}>
          {bad ? "예: 3:12" : "실물 타이머"}
        </span>
      </dd>
    </div>
  );
}
