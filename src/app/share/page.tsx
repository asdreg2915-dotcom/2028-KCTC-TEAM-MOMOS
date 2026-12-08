"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useSyncExternalStore } from "react";
import BeanList from "@/components/BeanList";
import CupGrid from "@/components/CupGrid";
import { primaryBtn, shell as baseShell } from "@/components/ui";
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

  const shell = `${baseShell} gap-5 landscape:max-w-3xl`;

  if (!payload) {
    return (
      <main className={`${shell} items-center justify-center text-center`}>
        <p className="text-muted">공유 링크가 올바르지 않아요.</p>
        <Link href="/" className="text-roast underline">
          홈으로
        </Link>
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
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href="/" className="text-sm text-muted">
            ← 홈
          </Link>
          <p className="mt-1 text-sm font-semibold text-roast">{author}님의 기록</p>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight">
            {session.title || `${session.setCount}세트 트라이앵귤레이션`}
          </h1>
          <p className="text-sm text-muted">
            {session.date}
          </p>
        </div>
        <div className="shrink-0 text-4xl font-bold leading-none tabular-nums">
          {sc.correct}
          <span className="text-lg text-muted">/{sc.total}</span>
        </div>
      </header>

      <CupGrid sets={session.sets} mode="view" />

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-bold">문제 원두</h2>
        <BeanList sets={session.sets} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-bold">복기 노트</h2>
        <p className="whitespace-pre-wrap rounded-xl border border-line bg-surface p-3 text-sm leading-relaxed">
          {session.note.trim() || "작성된 노트가 없어요."}
        </p>
      </section>

      {me ? (
        <button
          type="button"
          onClick={save}
          className={primaryBtn}
        >
          {me.name} 프로필에 사본 저장
        </button>
      ) : (
        <Link href="/" className="text-center text-sm text-roast underline">
          프로필을 만들면 이 기록을 저장할 수 있어요
        </Link>
      )}
    </main>
  );
}
