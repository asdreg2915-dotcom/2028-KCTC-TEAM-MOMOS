"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import AnswerGrid from "@/components/AnswerGrid";
import BeanSheetEditor from "@/components/BeanSheetEditor";
import MoreMenu from "@/components/MoreMenu";
import NoteField from "@/components/NoteField";
import Placement from "@/components/Placement";
import DuelBoard from "@/components/duel/DuelBoard";
import DuelPrompt from "@/components/duel/DuelPrompt";
import Lobby from "@/components/room/Lobby";
import PotCases from "@/components/room/PotCases";
import { closeRoom, setRoomBeans } from "@/lib/rooms";
import ResultCard from "@/components/ResultCard";
import InstaShare from "@/components/share/InstaShare";
import ShareButtons from "@/components/ShareButtons";
import { ReadyScreen, RunningClock } from "@/components/Timer";
import TopBar from "@/components/TopBar";
import { cardBase, chip, field, primaryBtn, shellPlain } from "@/components/ui";
import { toSheet } from "@/lib/beanSheet";
import { koDate } from "@/lib/calendar";
import { limitMs } from "@/lib/rules";
import { score, sessionSig } from "@/lib/score";
import { cycleMark, deleteSession, patchSession, patchSet, setTime, skipTimer, startTimer, submitSession, useDb } from "@/lib/store";
import type { CupIndex } from "@/lib/types";
import { syncNow } from "@/lib/sync/client";
import { useCountdown } from "@/lib/useCountdown";

export default function SessionView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const db = useDb();
  const [editTitle, setEditTitle] = useState(false);
  const [sound, setSound] = useState(true);
  const [saved, setSaved] = useState(false);
  /** 노트를 치는 중(자동 저장 0.5초 전)에도 저장 버튼을 켠다 */
  const [typing, setTyping] = useState(false);

  const session = db?.sessions.find((s) => s.id === id);
  const timer = useCountdown(session, sound);
  const author = db?.profiles.find((p) => p.id === session?.profileId)?.name ?? "";

  const beanNames = useMemo(() => {
    const names = new Set<string>();
    db?.sessions.forEach((s) => {
      const sheet = toSheet(s.beans, s.beanSheet);
      [sheet.kind === "blend" ? sheet.base : "", ...sheet.rows.flatMap((r) => [r.name, r.base ?? ""])].forEach((b) => b.trim() && names.add(b.trim()));
    });
    return [...names].sort();
  }, [db]);

  if (!db) return <main className={shellPlain} aria-busy />;
  if (!session) {
    return (
      <main className={shellPlain}>
        <TopBar back="/" title="세션 없음" />
        <p className="text-body text-sub">삭제된 세션이에요. 5분 안에 시작하지 않은 세션은 자동으로 삭제돼요.</p>
        <Link href="/" className="flex min-h-11 items-center text-body font-semibold text-accent">
          홈으로
        </Link>
      </main>
    );
  }

  const answering = session.status === "answering";
  const limit = limitMs(session.setCount);
  /** 처음 푸는 중일 때만 타이머 (다시 고치기는 시간 없이) */
  const fresh = answering && session.submittedAt === null && !session.untimed;
  const ready = fresh && session.startedAt === null;
  const running = fresh && session.startedAt !== null;
  const picked = session.sets.filter((s) => s.pick !== null).length;
  const sc = score(session);
  /** 채점까지 끝내고 저장했으면 정답도 잠근다 */
  const locked = !answering && !!session.gradedAt;

  const onTap = (i: number, cup: CupIndex) => {
    if (answering) cycleMark(session.id, i, cup);
    else if (!locked) patchSet(session.id, i, { answer: session.sets[i].answer === cup ? null : cup });
  };

  const submit = () => {
    const missing = session.sets.length - picked;
    if (missing > 0 && !confirm(`O나 △ 표시가 없는 세트가 ${missing}개 있어요. 그대로 제출할까요?`)) return;
    submitSession(session.id, limit);
  };

  /** 저장: 자동 저장과 별개로, 고친 게 있으면 켜진다. 쓰던 노트까지 남기고(칸을 벗어나면 저장됨) 바로 보낸 뒤 홈으로 */
  const dirty = typing || session.savedSig !== sessionSig(session);
  const save = () => {
    (document.activeElement as HTMLElement | null)?.blur();
    // 노트가 blur 로 저장된 뒤의 내용으로 서명
    setTimeout(() => {
      patchSession(session.id, (s) => ({ ...s, savedSig: sessionSig(s), gradedAt: s.gradedAt ?? (score(s).done ? Date.now() : undefined) }));
      setTyping(false);
      setSaved(true);
      void syncNow();
      setTimeout(() => router.push("/"), 700);
    }, 0);
  };

  const menu = [
    { label: "이름·날짜 수정", onSelect: () => setEditTitle(true) },
    {
      label: "기록 삭제",
      danger: true,
      onSelect: () => {
        if (!confirm("이 기록을 삭제할까요?")) return;
        // 방장이 지우면 방도 닫는다 (남은 사람 기록은 그대로)
        const room = db.rooms.find((r) => r.id === session.roomId);
        if (room && room.hostId === session.profileId && !room.closedAt) closeRoom(room.id);
        deleteSession(session.id);
        router.replace("/");
      },
    },
  ];

  return (
    <main className={shellPlain}>
      <TopBar back="/" title={session.title || `${session.setCount}세트`} right={<MoreMenu items={menu} />} />

      <div className="-mt-2 flex flex-wrap items-center gap-2 text-cap text-sub">
        <span className={`${chip} ${answering ? "text-accent" : sc.done ? "text-ok" : "text-warn"}`}>
          {ready ? "시작 전" : answering ? "풀이 중" : locked ? "✓ 채점 확정" : sc.done ? "✓ 채점 완료" : `△ 채점 ${sc.graded}/${sc.total}`}
        </span>
        <span>{koDate(session.date)}</span>
        {author && <span>· {author}</span>}
      </div>

      {editTitle && (
        <section className={`${cardBase} gap-2`}>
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

      {ready && session.roomId && <Lobby db={db} session={session} />}
      {session.roomId && session.setCount === 8 && <PotCases />}

      {ready && (
        <ReadyScreen
          n={session.setCount}
          limit={limit}
          sound={sound}
          onSound={setSound}
          onStart={() => {
            timer.unlock();
            startTimer(session.id);
          }}
          onSkip={() => skipTimer(session.id)}
        />
      )}

      {running && <RunningClock n={session.setCount} limit={limit} remaining={timer.remaining} call={timer.call} sound={sound} onSound={setSound} />}

      {!answering && <ResultCard session={session} onTimeChange={(ms) => setTime(session.id, ms)} />}

      {!ready && (
        <section className={`${cardBase} gap-3`} aria-label="답안지">
          <div className="flex items-center justify-between">
            <h2 className="label">답안지</h2>
            <span className="text-cap text-sub">{answering ? `답 ${picked}/${session.setCount}` : `${session.setCount * 3}잔`}</span>
          </div>
          <AnswerGrid sets={session.sets} mode={answering ? "answer" : locked ? "view" : "grade"} onTap={onTap} />
          <p className="text-cap text-sub">
            {answering
              ? "누를 때마다 O → △ → 빈칸. 세트마다 하나, O든 △든 표시한 컵이 내 답. 제출하면 바꿀 수 없어요."
              : locked
                ? "채점을 마치고 저장해서 확정됐어요. 이제 정답도 바꿀 수 없어요."
                : `다 같이 정답 컵을 짚을 때 그 칸을 눌러 채점. 초록 테두리 맞힘, 빨강 테두리 틀린 O, 초록 점선 정답 위치.${sc.done ? " 저장하면 채점이 확정돼 더는 못 바꿔요." : ""}`}
          </p>
        </section>
      )}

      {answering ? (
        !ready && (
          <button type="button" onClick={submit} className={`${primaryBtn} portrait:sticky portrait:bottom-[max(env(safe-area-inset-bottom),1rem)]`}>
            {running ? "타임 · 제출" : "제출"} <span className="font-semibold opacity-70">답 {picked}/{session.setCount}</span>
          </button>
        )
      ) : (
        <>
          {sc.done && <Placement session={session} correct={sc.correct} />}
          {session.roomId && <DuelBoard db={db} me={session.profileId} roomId={session.roomId} />}
          {session.roomId && <DuelPrompt db={db} me={session.profileId} roomId={session.roomId} />}
          <BeanSheetEditor key={session.id} beans={session.beans} sheet={session.beanSheet} suggestions={beanNames} shared={!!session.roomId} onChange={(sheet) => setRoomBeans(session.id, sheet)} />
          <NoteField value={session.note} onEdit={() => setTyping(true)} onSave={(note) => patchSession(session.id, (s) => ({ ...s, note }))} />
          <InstaShare db={db} session={session} />
          <ShareButtons session={session} author={author} />
          <button type="button" onClick={save} disabled={saved || !dirty} className={primaryBtn}>
            {saved ? "✓ 저장 완료" : dirty ? "저장" : "✓ 저장됨"}
          </button>
        </>
      )}
    </main>
  );
}
