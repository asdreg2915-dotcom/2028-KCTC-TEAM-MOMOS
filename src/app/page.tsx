"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import ProfileForm from "@/components/ProfileForm";
import { shell } from "@/components/ui";
import { score } from "@/lib/score";
import { activeProfile, createSession, today, useDb } from "@/lib/store";
import type { Session, SetCount } from "@/lib/types";

export default function Home() {
  const db = useDb();
  const router = useRouter();
  if (!db) return null;

  const me = activeProfile(db);

  if (!me) {
    return (
      <main className={shell}>
        <Title />
        <section className="sketch flex flex-col gap-3 border-2 border-ink bg-cell p-5">
          <h2 className="font-hand text-[26px] font-bold leading-none">내 프로필 만들기</h2>
          <p className="text-sm text-muted">답안지와 복기 노트는 프로필마다 따로 쌓여요.</p>
          <ProfileForm />
        </section>
      </main>
    );
  }

  const mine = db.sessions.filter((s) => s.profileId === me.id);
  const totals = mine.reduce(
    (acc, s) => {
      const sc = score(s);
      return { correct: acc.correct + sc.correct, graded: acc.graded + sc.graded };
    },
    { correct: 0, graded: 0 },
  );
  const rate = totals.graded ? Math.round((totals.correct / totals.graded) * 100) : null;

  const start = (setCount: SetCount) => {
    const s = createSession({ profileId: me.id, title: "", date: today(), setCount });
    router.push(`/session/${s.id}`);
  };

  return (
    <main className={shell}>
      <div className="flex items-start justify-between gap-3">
        <Title />
        <Link
          href="/profile"
          className="sketch-a mt-1 shrink-0 border-2 border-ink px-3 py-1 font-hand text-lg font-bold"
        >
          {me.name} 님 ▾
        </Link>
      </div>

      <section className="grid grid-cols-2 gap-2">
        {([8, 6] as SetCount[]).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => start(n)}
            className="sketch marker-shadow flex flex-col items-start gap-3 border-2 border-ink bg-roast p-4 text-left text-white dark:text-bg"
          >
            <TableDots sets={n} />
            <span>
              <span className="block font-hand text-4xl font-bold leading-none">{n}세트</span>
              <span className="mt-1 block font-hand text-lg opacity-90">새 답안지</span>
            </span>
          </button>
        ))}
      </section>

      {rate !== null && (
        <section className="flex items-end justify-between border-y-2 border-dashed border-ink/40 py-3">
          <div>
            <div className="mb-1 font-hand text-xl text-muted">누적 정답률</div>
            <div className="hl font-hand text-5xl font-bold leading-none">
              {rate}
              <span className="text-3xl">%</span>
            </div>
          </div>
          <div className="text-right text-sm text-muted">
            <div>
              훈련 <b className="text-ink tabular-nums">{mine.length}</b>회
            </div>
            <div>
              세트 <b className="text-ink tabular-nums">{totals.correct}</b>/{totals.graded} 맞힘
            </div>
          </div>
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="font-hand text-[26px] font-bold leading-none">내 기록</h2>
        {mine.length === 0 ? (
          <p className="sketch border-2 border-dashed border-ink/40 p-6 text-center font-hand text-xl text-muted">
            위에서 답안지를 열면 여기에 쌓여요.
          </p>
        ) : (
          <ul className="flex flex-col divide-y-2 divide-dashed divide-ink/25">
            {mine.map((s) => (
              <li key={s.id}>
                <SessionRow session={s} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function SessionRow({ session: s }: { session: Session }) {
  const sc = score(s);
  const status = s.status === "answering" ? "풀이 중" : sc.done ? null : "채점 중";
  return (
    <Link href={`/session/${s.id}`} className="flex items-center gap-3 py-3 active:bg-surface">
      <div className="min-w-0 flex-1">
        <div className="truncate font-hand text-xl font-bold leading-tight">{s.title || `${s.setCount}세트 트라이앵귤레이션`}</div>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted">
          <span className="tabular-nums">{s.date}</span>
          {s.note.trim() && <span>노트 있음</span>}
        </div>
      </div>
      <ResultStrip session={s} />
      {status ? (
        <span className="w-14 shrink-0 text-right font-hand text-lg text-roast">{status}</span>
      ) : (
        <span className="w-14 shrink-0 text-right font-hand text-2xl font-bold">
          {sc.correct}/{sc.total}
        </span>
      )}
    </Link>
  );
}

/** 세트별 맞힘/틀림을 한 줄로 */
function ResultStrip({ session }: { session: Session }) {
  if (session.status === "answering") return null;
  return (
    <div className="flex gap-0.5" aria-hidden>
      {session.sets.map((set, i) => (
        <i
          key={i}
          className={`block h-4 w-1.5 rounded-[2px] ${
            set.answer === null ? "bg-line" : set.pick === set.answer ? "bg-ok" : "bg-bad"
          }`}
        />
      ))}
    </div>
  );
}

/** 테이블에 깔리는 컵 배열 미리보기 (세트 × 3행) */
function TableDots({ sets }: { sets: number }) {
  return (
    <span className="grid grid-flow-col grid-rows-3 gap-[3px]" aria-hidden>
      {Array.from({ length: sets * 3 }, (_, i) => (
        <i key={i} className={`block size-2.5 border-[1.5px] border-current ${SHAPES[i % 4]}`} />
      ))}
    </span>
  );
}

const SHAPES = ["sketch", "sketch-a", "sketch-b", "sketch-c"];

function Title() {
  return (
    <header>
      <p className="font-hand text-xl text-roast">KCTC 2028 준비 모모스</p>
      <h1 className="font-hand text-[40px] font-bold leading-none">트라이앵귤레이션</h1>
    </header>
  );
}
