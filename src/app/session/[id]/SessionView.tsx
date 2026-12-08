"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import BeanSet from "@/components/BeanSet";
import CupGrid from "@/components/CupGrid";
import ShareButtons from "@/components/ShareButtons";
import TopBar from "@/components/TopBar";
import { field, ghostBtn, note, primaryBtn, shell } from "@/components/ui";
import { score } from "@/lib/score";
import { cycleMark, deleteSession, patchSession, patchSet, useDb } from "@/lib/store";
import type { CupIndex } from "@/lib/types";

export default function SessionView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const db = useDb();
  const [editTitle, setEditTitle] = useState(false);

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
      <main className={`${shell} text-center`}>
        <TopBar back={{ href: "/", label: "목록" }} />
        <p className="text-muted">기록을 찾을 수 없습니다.</p>
        <Link href="/" className="font-medium text-main underline">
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

  return (
    <main className={`${shell} gap-5 landscape:max-w-3xl landscape:gap-3`}>
      <TopBar
        back={{ href: "/", label: "목록" }}
        right={
          <span className="font-hand text-lg opacity-80">
            {answering ? "풀이 중" : sc.done ? "채점 완료" : "채점 중"}
          </span>
        }
      />
      <header className="flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          {editTitle ? (
            <div className="mt-1 flex flex-wrap gap-2">
              <input
                autoFocus
                defaultValue={session.title}
                placeholder="훈련 이름"
                onBlur={(e) => {
                  patchSession(session.id, (s) => ({ ...s, title: e.target.value.trim() }));
                  setEditTitle(false);
                }}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                className={`${field} flex-1 font-bold`}
              />
              <input
                type="date"
                defaultValue={session.date}
                onChange={(e) =>
                  e.target.value && patchSession(session.id, (s) => ({ ...s, date: e.target.value }))
                }
                className={field}
              />
            </div>
          ) : (
            <button type="button" onClick={() => setEditTitle(true)} className="mt-0.5 block text-left">
              <h1 className="font-hand text-[32px] font-bold leading-none landscape:text-[28px]">
                {session.title || `${session.setCount}세트 트라이앵귤레이션`}
              </h1>
              <p className="mt-0.5 flex flex-wrap gap-x-2 text-sm text-muted">
                <span>{session.date}</span>
                <span>{author}</span>
                <span className="underline decoration-line underline-offset-2">이름·날짜 수정</span>
              </p>
            </button>
          )}
        </div>
        {!answering && (
          <div className="shrink-0 text-right">
            <div className="hl font-hand text-5xl font-bold leading-none">
              {sc.correct}
              <span className="text-2xl text-muted">/{sc.total}</span>
            </div>
            <div className="mt-1.5 font-hand text-base text-muted">
              {sc.done ? "채점 완료" : `채점 ${sc.graded}/${sc.total}`}
            </div>
          </div>
        )}
      </header>

      <section className="flex flex-col gap-2">
        <p className={`${note} self-start`}>
          {answering ? (
            <>
              칸을 누를 때마다 <b>O</b> → <b>X</b> → <b>△</b> → 빈칸.{" "}
              <span>O가 내 답이에요.</span>
            </>
          ) : (
            "다같이 짚는 정답 컵을 눌러 채점하세요."
          )}
        </p>
        <CupGrid sets={session.sets} mode={answering ? "answer" : "grade"} onTap={onTap} />
        {!answering && (
          <p className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-muted">
            <Legend className="bg-ok">맞힘</Legend>
            <Legend className="bg-bad">틀린 O</Legend>
            <Legend className="border-[1.5px] border-dashed border-ok bg-ok-soft">정답 위치</Legend>
          </p>
        )}
      </section>

      {answering ? (
        <button type="button" onClick={submit} className={`${primaryBtn} portrait:sticky portrait:bottom-4`}>
          제출하기 (O {picked}/{session.setCount})
        </button>
      ) : (
        <>
          <BeanSet
            beans={session.beans}
            suggestions={beanNames}
            onChange={(beans) => patchSession(session.id, (s) => ({ ...s, beans }))}
          />

          <section className="flex flex-col gap-2">
            <h2 className="font-hand text-[26px] font-bold leading-none">복기 노트</h2>
            <textarea
              value={session.note}
              onChange={(e) => patchSession(session.id, (s) => ({ ...s, note: e.target.value }))}
              rows={6}
              placeholder="헷갈린 세트, 놓친 향미, 다음에 시도할 것"
              className={`${field} leading-relaxed`}
            />
            <p className="text-xs text-muted">입력하는 대로 이 기기에 저장돼요.</p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="font-hand text-[26px] font-bold leading-none">팀에 공유</h2>
            <ShareButtons session={session} author={author} />
          </section>

          <div className="grid grid-cols-2 gap-3 border-t-2 border-dashed border-ink/30 pt-4">
            <button type="button" onClick={reopen} className={ghostBtn}>
              답안 다시 고치기
            </button>
            <button type="button" onClick={remove} className={`${ghostBtn} text-bad`}>
              기록 삭제
            </button>
          </div>
        </>
      )}
    </main>
  );
}

function Legend({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1">
      <i className={`sketch inline-block size-3.5 border-[1.5px] border-ink ${className}`} />
      {children}
    </span>
  );
}
