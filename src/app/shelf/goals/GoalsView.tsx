"use client";

import { useState } from "react";
import Cup from "@/components/shelf/Cup";
import { DemoBar } from "@/components/shelf/Panels";
import TopBar from "@/components/TopBar";
import { cardBase, chip, choice, shellPlain } from "@/components/ui";
import { CATEGORIES, GOALS } from "@/lib/shelf/goals.ts";
import { useShelfScope } from "@/lib/shelf/useShelfScope";

/** 목표와 컵: 달성 조건 · 진행도 · 받을 컵을 미리 본다. 달성하면 한 번만, 등급과 상관없이 계속 내 것 */
export default function GoalsView() {
  const v = useShelfScope();
  const back = `/shelf${v.query}`;
  const owned = new Map((v.state?.owned ?? []).map((c) => [c.id, c.at]));
  const [tab, setTab] = useState<string>("전체");
  const shown = GOALS.filter((g) => tab === "전체" || (tab === "받은 컵" ? owned.has(g.id) : g.cat === tab));

  return (
    <main className={shellPlain}>
      <TopBar back={back} title="목표와 컵" />
      <DemoBar path="/shelf/goals" scenario={v.scenario} />
      <p className="text-body text-sub">
        아래 목표를 채우면 컵을 하나씩 받아요. 조건을 채운 세션을 끝내면 홈에서 바로 받고, 받은 컵은 내 선반에 올려 둘 수 있어요. 한 번 받은 컵은 계속 내 거예요. <b className="text-text">받은 컵 {owned.size} / {GOALS.length}</b>
      </p>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="radiogroup" aria-label="목표 종류">
        {["전체", "받은 컵", ...CATEGORIES].map((t) => (
          <button key={t} type="button" role="radio" aria-checked={tab === t} onClick={() => setTab(t)} className={`${choice(tab === t)} shrink-0`}>
            {t}
            {t !== "전체" && t !== "받은 컵" && <span className="opacity-70">{GOALS.filter((g) => g.cat === t).length}</span>}
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className={`${cardBase} text-body text-sub`}>아직 받은 컵이 없어요.</p>}
      <ul className="flex flex-col gap-3">
        {shown.map((goal) => {
          const p = v.goals?.find((x) => x.id === goal.id);
          const at = owned.get(goal.id);
          const pctDone = at ? 100 : Math.round((p?.ratio ?? 0) * 100);
          return (
            <li key={goal.id} className={`${cardBase} flex-row gap-3`}>
              <div className={`flex size-24 shrink-0 items-end justify-center rounded-btn bg-ivory ${at ? "" : "opacity-60 grayscale"}`}>
                <Cup id={goal.id} className={`size-20 ${at ? "soft-drop" : ""}`} />
              </div>
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <h2 className="text-lead font-bold">{goal.title}</h2>
                  {at ? <span className={`${chip} text-ok`}>✓ 받음</span> : <span className={`${chip} text-sub`}>{goal.cat}</span>}
                </div>
                <p className="text-cap text-sub">이렇게 하면 받아요</p>
                <p className="text-body font-semibold">{goal.rule}</p>
                <p className="text-cap text-sub">
                  받는 컵 · <span className="text-text">{goal.cup}</span>
                </p>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-raised" role="progressbar" aria-valuenow={pctDone} aria-valuemin={0} aria-valuemax={100} aria-label={`${goal.title} 진행도`}>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${pctDone}%` }} />
                </div>
                <p className="text-cap text-sub">
                  {at ? `${new Date(at).toLocaleDateString("ko-KR")}에 받음` : goal.needsAttendance ? "참석 기록이 앱에 생기면 받을 수 있어요" : p ? (p.text.includes("/") ? `지금 ${p.text}` : p.text === "아직" ? "아직 못 채웠어요" : p.text) : "확인하는 중…"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
