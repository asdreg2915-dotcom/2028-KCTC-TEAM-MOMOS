"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useSyncExternalStore } from "react";
import BeanSet from "@/components/BeanSet";
import CupGrid from "@/components/CupGrid";
import IconTile from "@/components/IconTile";
import { primaryBtn, shell } from "@/components/ui";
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
        <p className="px-1 font-mono text-sm text-frame-muted">공유 링크가 올바르지 않아요.</p>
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
        <span className="font-mono text-[13px] text-frame-muted">shared by {author}</span>
        <span className="size-12" />
      </div>

      <section className="panel flex flex-col gap-4 bg-fog px-5 pb-5 pt-6">
        <div className="flex items-start justify-between gap-3">
          <h1 className="font-mono text-[28px] leading-[1.1] tracking-tight">
            {session.title || `${session.setCount}SET-${session.date.slice(5).replace("-", "")}`}
          </h1>
          <span className="shrink-0 text-[52px] font-bold leading-[0.85] tracking-[-0.05em] tabular-nums">
            {sc.correct}
            <span className="text-[22px] font-medium tracking-normal text-muted">/{sc.total}</span>
          </span>
        </div>
        <div className="flex justify-between font-mono text-[13px]">
          <span>[ {author}님의 기록 ]</span>
          <span>{session.date.replaceAll("-", ".")}</span>
        </div>
      </section>

      <CupGrid sets={session.sets} mode="view" />

      <BeanSet beans={session.beans} />

      <section className="panel flex flex-col gap-3 bg-cream px-5 pb-6 pt-6">
        <h2 className="text-[28px] font-bold leading-none tracking-[-0.03em]">note</h2>
        <p className="whitespace-pre-wrap font-mono text-[14px] leading-[28px]">
          {session.note.trim() || "작성된 노트가 없어요."}
        </p>
      </section>

      {me ? (
        <button type="button" onClick={save} className={primaryBtn}>
          {me.name} 프로필에 사본 저장
        </button>
      ) : (
        <Link href="/" className="px-1 text-center font-mono text-sm text-frame-ink underline">
          프로필을 만들면 이 기록을 저장할 수 있어요
        </Link>
      )}
    </main>
  );
}
