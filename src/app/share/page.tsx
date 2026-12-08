"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useSyncExternalStore } from "react";
import BeanSet from "@/components/BeanSet";
import CupGrid from "@/components/CupGrid";
import IconTile from "@/components/IconTile";
import Placement from "@/components/Placement";
import { panel, primaryBtn, shell, titleText, topLabel } from "@/components/ui";
import { clock } from "@/lib/rules";
import { score } from "@/lib/score";
import { decodeShare } from "@/lib/share";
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
      <main className={shell}>
        <IconTile icon="back" href="/" label="홈으로" />
        <p className="px-1 font-mono text-cap text-frame-muted">공유 링크가 올바르지 않아요.</p>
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
    <main className={shell}>
      <div className="flex items-center justify-between">
        <IconTile icon="back" href="/" label="홈으로" />
        <span className={topLabel}>shared by {author}</span>
        <span className="size-12" />
      </div>

      <section className={`${panel} gap-4 bg-fog`}>
        <div className="flex items-start justify-between gap-3">
          <h1 className="font-mono text-title">
            {session.title || `${session.setCount}SET-${session.date.slice(5).replace("-", "")}`}
          </h1>
          <span className="shrink-0 text-display font-bold tabular-nums">
            {sc.correct}
            <span className="text-lead font-medium text-muted">/{sc.total}</span>
          </span>
        </div>
        <div className="flex justify-between font-mono text-cap">
          <span>[ {author}님의 기록 ]</span>
          <span>
            {session.date.replaceAll("-", ".")}
            {session.timeMs !== null && ` · ${clock(session.timeMs)}`}
          </span>
        </div>
      </section>

      <CupGrid sets={session.sets} mode="view" />

      {sc.done && <Placement session={session} correct={sc.correct} />}

      <BeanSet beans={session.beans} />

      <section className={`${panel} gap-3 bg-cream`}>
        <h2 className={titleText}>note</h2>
        <p className="ruled whitespace-pre-wrap font-mono text-cap leading-7">
          {session.note.trim() || "작성된 노트가 없어요."}
        </p>
      </section>

      {me ? (
        <button type="button" onClick={save} className={primaryBtn}>
          {me.name} 프로필에 사본 저장
        </button>
      ) : (
        <Link href="/" className="flex min-h-11 items-center justify-center px-1 font-mono text-cap text-frame-ink underline">
          프로필을 만들면 이 기록을 저장할 수 있어요
        </Link>
      )}
    </main>
  );
}
