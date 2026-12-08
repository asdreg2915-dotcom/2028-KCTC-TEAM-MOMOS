"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import BeanSet from "@/components/BeanSet";
import { Bubble, Notch, Track } from "@/components/bits";
import CupGrid from "@/components/CupGrid";
import IconTile from "@/components/IconTile";
import ShareButtons from "@/components/ShareButtons";
import { field, primaryBtn, shell } from "@/components/ui";
import { score } from "@/lib/score";
import { cycleMark, deleteSession, patchSession, patchSet, useDb } from "@/lib/store";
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
      <main className={shell}>
        <IconTile icon="back" href="/" label="뒤로" />
        <p className="px-1 font-mono text-sm text-frame-muted">기록을 찾을 수 없습니다.</p>
        <Link href="/" className="font-mono text-sm underline">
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
    if (missing > 0 && !confirm(`O 표시가 없는 세트가 ${missing}개 있어요. 그대로 제출할까요?`)) {
      return;
    }
    patchSession(session.id, (s) => ({ ...s, status: "submitted", submittedAt: Date.now() }));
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

  const code = `${session.setCount}SET-${session.date.slice(5).replace("-", "")}`;
  const progress = answering ? picked / session.setCount : sc.graded / sc.total;
  const stamp = new Date(session.submittedAt ?? session.createdAt);
  const time = stamp.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  return (
    <main className={`${shell} landscape:max-w-3xl`}>
      <div className="relative flex items-center justify-between">
        <IconTile icon="back" href="/" label="뒤로" />
        <span className="font-mono text-[13px] text-frame-muted">{author}</span>
        <IconTile icon="more" onClick={() => setMenu((v) => !v)} label="더보기" />
        {menu && (
          <Bubble className="absolute right-0 top-14 z-20 flex w-60 flex-col items-start gap-3 text-[17px]">
            <button type="button" onClick={() => { setMenu(false); setEditTitle(true); }}>이름·날짜 수정</button>
            {!answering && <button type="button" onClick={() => { setMenu(false); reopen(); }}>답안 다시 고치기</button>}
            <button type="button" onClick={() => { setMenu(false); remove(); }} className="text-bad">기록 삭제</button>
          </Bubble>
        )}
      </div>

      <section className="panel flex flex-col gap-4 bg-fog px-5 pb-5 pt-6">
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
            <h1 className="font-mono text-[28px] leading-[1.1] tracking-tight">{session.title || code}</h1>
            {!answering && (
              <span className="shrink-0 text-[52px] font-bold leading-[0.85] tracking-[-0.05em] tabular-nums">
                {sc.correct}
                <span className="text-[22px] font-medium tracking-normal text-muted">/{sc.total}</span>
              </span>
            )}
          </div>
        )}
        <div className="flex justify-between font-mono text-[13px]">
          <span>[ {answering ? "풀이 중" : sc.done ? "채점 완료" : "채점 중"} ]</span>
          <span>{session.date.replaceAll("-", ".")} {time}</span>
        </div>
        <Track value={progress} />
        <p className="font-mono text-[13px] leading-relaxed">
          {answering
            ? "컵을 누를 때마다 O → X → △ → 빈칸. O가 내 답, 세트마다 하나."
            : "다같이 정답 컵을 짚을 때 그 컵을 눌러 채점. 초록 테두리 맞힘, 빨강 틀린 O, 점선 정답 위치."}
        </p>
        <Notch pad={20} />
        <div className="flex justify-between font-mono text-[13px]">
          <span>{answering ? `O ${picked}/${session.setCount}` : `채점 ${sc.graded}/${sc.total}`}</span>
          <span>{session.setCount * 3} CUPS</span>
        </div>
      </section>

      <CupGrid sets={session.sets} mode={answering ? "answer" : "grade"} onTap={onTap} />

      {answering ? (
        <button type="button" onClick={submit} className={`${primaryBtn} portrait:sticky portrait:bottom-4`}>
          제출하기 · O {picked}/{session.setCount}
        </button>
      ) : (
        <>
          <BeanSet
            beans={session.beans}
            suggestions={beanNames}
            onChange={(beans) => patchSession(session.id, (s) => ({ ...s, beans }))}
          />

          <section className="panel flex flex-col gap-3 bg-cream px-5 pb-5 pt-6">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[28px] font-bold leading-none tracking-[-0.03em]">note</h2>
              <span className="label">[ 복기 노트 ]</span>
            </div>
            <textarea
              value={session.note}
              onChange={(e) => patchSession(session.id, (s) => ({ ...s, note: e.target.value }))}
              rows={7}
              placeholder="헷갈린 세트, 놓친 향미, 다음에 시도할 것"
              className="w-full resize-none bg-[repeating-linear-gradient(transparent,transparent_27px,var(--line)_27px,var(--line)_28px)] font-mono text-[14px] leading-[28px] text-ink placeholder:text-muted/70 focus:outline-none"
            />
            <span className="font-mono text-[11px] text-muted">입력하는 대로 이 기기에 저장</span>
          </section>

          <ShareButtons session={session} author={author} />
        </>
      )}
    </main>
  );
}
