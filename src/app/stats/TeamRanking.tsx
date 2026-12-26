"use client";

import { useState } from "react";
import { MeterList } from "@/components/Charts";
import Segmented from "@/components/Segmented";
import { card } from "@/components/ui";
import type { teamRanking } from "@/lib/team";
import type { Profile } from "@/lib/types";

type By = "rate" | "sessions";
const BY: { key: By; label: string }[] = [
  { key: "rate", label: "정답률" },
  { key: "sessions", label: "세션 수" },
];

/** 사람별 정답률 ↔ 세션 수. 고른 것으로 줄 세우고, 다른 하나는 숫자 아래 작게 */
export default function TeamRanking({ ranking, me, groups }: { ranking: ReturnType<typeof teamRanking>; me: Profile; groups: number }) {
  const [by, setBy] = useState<By>("rate");
  const most = Math.max(1, ...ranking.map((r) => r.sessions));
  const rows = by === "rate" ? ranking : [...ranking].sort((a, b) => b.sessions - a.sessions || (b.rate ?? -1) - (a.rate ?? -1));
  return (
    <section className={card} aria-label={by === "rate" ? "사람별 정답률" : "사람별 세션 수"}>
      <div>
        <h2 className="label">{by === "rate" ? "사람별 정답률" : "사람별 세션 수"}</h2>
        <p className="mt-1 text-cap text-sub">
          {by === "rate" ? "채점한 세트 기준" : "채점한 세션 기준"} · 팀 세션 {groups}개
        </p>
      </div>
      <Segmented label="사람별 비교 기준" items={BY} value={by} onChange={setBy} />
      <MeterList
        rows={rows.map((r) => ({
          key: r.profile.id,
          label: r.profile.id === me.id ? `${r.profile.name} (나)` : r.profile.name,
          ...(by === "rate"
            ? { value: r.rate, detail: `${r.correct}/${r.graded}` }
            : { value: Math.round((r.sessions / most) * 100), text: `${r.sessions}회`, detail: r.rate === null ? "—" : `${r.rate}%` }),
        }))}
      />
    </section>
  );
}
