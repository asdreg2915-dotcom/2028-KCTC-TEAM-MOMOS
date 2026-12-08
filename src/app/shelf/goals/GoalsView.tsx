"use client";

import Cup from "@/components/shelf/Cup";
import { DemoBar } from "@/components/shelf/Panels";
import TopBar from "@/components/TopBar";
import { cardBase, chip, shellPlain } from "@/components/ui";
import { GOALS } from "@/lib/shelf/goals.ts";
import { useShelfScope } from "@/lib/shelf/useShelfScope";

/** 목표와 컵: 달성 조건 · 진행도 · 받을 컵을 미리 본다. 달성하면 한 번만, 등급과 상관없이 계속 내 것 */
export default function GoalsView() {
  const v = useShelfScope();
  const back = `/shelf${v.query}`;
  const owned = new Map((v.state?.owned ?? []).map((c) => [c.id, c.at]));

  return (
    <main className={shellPlain}>
      <TopBar back={back} title="목표와 컵" />
      <DemoBar path="/shelf/goals" scenario={v.scenario} />
      <p className="text-body text-sub">목표마다 컵을 한 번만 받아요. 스푼 등급이 내려가도 받은 컵은 그대로예요.</p>

      <ul className="flex flex-col gap-3">
        {GOALS.map((goal) => {
          const p = v.goals?.find((x) => x.id === goal.id);
          const at = owned.get(goal.id);
          const pctDone = at ? 100 : Math.round((p?.ratio ?? 0) * 100);
          return (
            <li key={goal.id} className={`${cardBase} flex-row gap-3`}>
              <div className={`flex size-24 shrink-0 items-end justify-center rounded-btn bg-ivory ${at ? "" : "opacity-60 grayscale"}`}>
                <Cup id={goal.id} className={`size-20 ${at ? "soft-drop" : ""}`} />
              </div>
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lead font-bold">{goal.title}</h2>
                  {at && <span className={`${chip} text-ok`}>✓ 받음</span>}
                </div>
                <p className="text-body">{goal.rule}</p>
                <p className="text-cap font-semibold">→ {goal.cup}</p>
                <p className="text-cap text-sub">{goal.about}</p>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-raised" role="progressbar" aria-valuenow={pctDone} aria-valuemin={0} aria-valuemax={100} aria-label={`${goal.title} 진행도`}>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${pctDone}%` }} />
                </div>
                <p className="text-cap text-sub">
                  {at ? `${new Date(at).toLocaleDateString("ko-KR")}에 받음` : p ? p.text : "확인하는 중…"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
