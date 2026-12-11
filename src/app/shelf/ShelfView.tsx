"use client";

import Link from "next/link";
import Cup from "@/components/shelf/Cup";
import Mascot from "@/components/shelf/Mascot";
import LevelCard from "@/components/progress/LevelCard";
import SpoonCard from "@/components/progress/SpoonCard";
import { DemoBar, GradeCard } from "@/components/shelf/Panels";
import Shelf from "@/components/shelf/Shelf";
import { SpoonBadge } from "@/components/shelf/Spoon";
import TopBar from "@/components/TopBar";
import { cardBase, secondaryBtn, shellPlain, textBtn } from "@/components/ui";
import { GOALS } from "@/lib/shelf/goals.ts";
import { loadLook } from "@/lib/shelf/store";
import { useShelfScope } from "@/lib/shelf/useShelfScope";
import { finishedCount, levelOf, spoonOf } from "@/lib/progress";
import { GRADE_NAMES } from "@/lib/shelf/grade.ts";
import { useDb } from "@/lib/store";

/** 프로필 바꾸기: 팀원마다 자기 캐릭터로 고르는 화면(/profile)으로 */
const switcher = (
  <Link href="/profile" className={`${textBtn} -mr-2 px-2 text-accent`}>
    프로필 바꾸기
  </Link>
);

/** 내 선반: 꾸민 캐릭터 + 스푼 등급 + 진열한 컵을 한 화면에 (홈 오른쪽 위 캐릭터를 누르면 바로 여기) */
export default function ShelfView() {
  const v = useShelfScope();
  const db = useDb();
  if (!db || v.loading || !v.me || !v.state) {
    return (
      <main className={shellPlain}>
        <TopBar back="/" title="내 선반" right={switcher} />
      </main>
    );
  }
  const { me, state, scenario, scope, query } = v;
  const fresh = v.awarded;
  const count = finishedCount(db.sessions, me.id);
  const spoon = spoonOf(db.sessions, me.id);
  const last = spoon.placements.at(-1);

  return (
    <main className={shellPlain}>
      <TopBar back="/" title="내 선반" right={switcher} />
      <DemoBar path="/shelf" scenario={scenario} />

      <section className={`${cardBase} flex-row items-center gap-4`} aria-label="내 캐릭터">
        <Mascot look={loadLook(me.id)} className="size-36 shrink-0" label={`${me.name}의 캐릭터`} />
        <div className="flex flex-1 flex-col items-center gap-3">
          {scenario ? (
            <SpoonBadge state={state.grade} demo />
          ) : (
            <div className="flex flex-col items-center gap-1">
              <span className="num-x text-stat">LV {levelOf(count).level}</span>
              <span className="text-cap font-bold">{last ? GRADE_NAMES[last.grade] : "스푼 배치 전"}</span>
            </div>
          )}
          <div className="grid w-full grid-cols-2 gap-2">
            <Link href="/shelf/dress" className={secondaryBtn}>
              꾸미기
            </Link>
            <Link href="/walk" className={secondaryBtn}>
              산책
            </Link>
          </div>
        </div>
      </section>

      {scenario ? (
        <GradeCard g={state.grade} settings={v.settings} />
      ) : (
        <>
          <LevelCard count={count} />
          <SpoonCard s={spoon} />
        </>
      )}
      {v.error && <p className="text-cap text-bad">✕ 판정 서버에 닿지 못했어요. 지난 결과를 보여 줘요.</p>}

      {fresh.length > 0 && (
        <section className={`${cardBase} cup-pop gap-2 bg-ivory`} aria-live="polite">
          <h2 className="text-lead font-bold">새 컵을 받았어요</h2>
          <ul className="grid grid-cols-4 gap-2">
            {fresh.map((id) => (
              <li key={id} className="flex flex-col items-center gap-1">
                <Cup id={id} className="soft-drop size-16" />
                <span className="text-center text-cap font-semibold">{GOALS.find((g) => g.id === id)?.cup}</span>
              </li>
            ))}
          </ul>
          <p className="text-cap text-sub">컬렉션에 들어갔어요. 빈 칸을 눌러 선반에 올려 보세요.</p>
        </section>
      )}

      <section className="flex flex-col gap-2" aria-label="선반">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lead font-bold">선반</h2>
          <span className="text-cap text-sub">
            소장 {state.owned.length} · 진열 {state.slots.filter(Boolean).length}
          </span>
        </div>
        <Shelf scope={scope} state={state} fresh={fresh} />
      </section>

      <Link href={`/shelf/goals${query}`} className={secondaryBtn}>
        목표와 컵
      </Link>
    </main>
  );
}
