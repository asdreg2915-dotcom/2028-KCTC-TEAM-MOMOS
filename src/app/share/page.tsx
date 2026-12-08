"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useSyncExternalStore } from "react";
import AnswerGrid from "@/components/AnswerGrid";
import BeanSet from "@/components/BeanSet";
import Placement from "@/components/Placement";
import SetStrip from "@/components/SetStrip";
import TopBar from "@/components/TopBar";
import { card, primaryBtn, shellPlain } from "@/components/ui";
import { koDate } from "@/lib/calendar";
import { clock } from "@/lib/rules";
import { score } from "@/lib/score";
import { decodeShare } from "@/lib/share";
import { pct } from "@/lib/stats";
import { activeProfile, importSession, useDb } from "@/lib/store";

function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

export default function SharePage() {
  const hash = useSyncExternalStore(subscribeHash, () => location.hash.slice(1), () => null);
  const payload = useMemo(() => (hash ? decodeShare(hash) : null), [hash]);
  const db = useDb();
  const router = useRouter();

  if (hash === null || !db) return null;

  if (!payload) {
    return (
      <main className={shellPlain}>
        <TopBar back="/" title="공유 기록" />
        <p className="text-body text-sub">공유 링크가 올바르지 않아요.</p>
      </main>
    );
  }

  const { author, session } = payload;
  const sc = score(session);
  const me = activeProfile(db);

  const save = () => {
    if (!me) return;
    const copy = importSession(session, me.id);
    router.push(`/session/${copy.id}`);
  };

  return (
    <main className={shellPlain}>
      <TopBar back="/" title={session.title || `${session.setCount}세트`} />
      <p className="-mt-2 text-cap text-sub">
        {author}님의 기록 · {koDate(session.date)}
      </p>

      <section className={card} aria-label="결과">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="label">점수</h2>
            <p className="num-x text-hero">
              {sc.correct}
              <span className="text-stat text-sub">/{sc.total}</span>
            </p>
          </div>
          <dl className="flex gap-5 text-right">
            <div>
              <dt className="label">정답률</dt>
              <dd className="num text-stat">{sc.graded ? `${pct(sc.correct, sc.graded)}%` : "—"}</dd>
            </div>
            {session.timeMs !== null && (
              <div>
                <dt className="label">시간</dt>
                <dd className="num text-stat">{clock(session.timeMs)}</dd>
              </div>
            )}
          </dl>
        </div>
        <SetStrip session={session} />
      </section>

      <section className={`${card} gap-3`} aria-label="답안지">
        <h2 className="label">답안지</h2>
        <AnswerGrid sets={session.sets} mode="view" />
      </section>

      {sc.done && <Placement session={session} correct={sc.correct} />}

      <BeanSet beans={session.beans} />

      <section className={`${card} gap-2`}>
        <h2 className="label">복기 노트</h2>
        <p className="whitespace-pre-wrap text-body">{session.note.trim() || "작성된 노트가 없어요."}</p>
      </section>

      {me ? (
        <button type="button" onClick={save} className={primaryBtn}>
          {me.name} 기록으로 저장
        </button>
      ) : (
        <Link href="/" className="flex min-h-11 items-center justify-center text-body font-semibold text-accent">
          프로필을 만들면 이 기록을 저장할 수 있어요
        </Link>
      )}
    </main>
  );
}
