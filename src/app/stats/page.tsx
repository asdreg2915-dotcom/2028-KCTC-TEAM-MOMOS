"use client";

import { useState } from "react";
import Segmented from "@/components/Segmented";
import TabBar from "@/components/TabBar";
import TopBar from "@/components/TopBar";
import { shell } from "@/components/ui";
import { activeProfile, useDb } from "@/lib/store";
import PersonalStats from "./PersonalStats";
import TeamStats from "./TeamStats";

type Filter = "all" | 8 | 6;
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "전체" },
  { key: 8, label: "8세트" },
  { key: 6, label: "6세트" },
];
const TABS: { key: "me" | "team"; label: string }[] = [
  { key: "me", label: "개인" },
  { key: "team", label: "팀" },
];

/** 통계: 개인 / 팀 하위 탭 → 세트 수 필터(아래 모든 숫자에 적용) */
export default function StatsPage() {
  const db = useDb();
  const [tab, setTab] = useState<"me" | "team">("me");
  const [filter, setFilter] = useState<Filter>("all");
  if (!db)
    return (
      <main className={shell} aria-busy>
        <TopBar title="통계" />
        <TabBar />
      </main>
    );
  const me = activeProfile(db);
  if (!me) {
    return (
      <main className={shell}>
        <TopBar title="통계" />
        <p className="text-body text-sub">홈에서 프로필을 먼저 만들어 주세요.</p>
        <TabBar />
      </main>
    );
  }

  const pick = <T extends { setCount: number }>(list: T[]) => (filter === "all" ? list : list.filter((s) => s.setCount === filter));
  const all = db.sessions.filter((s) => s.profileId === me.id);

  return (
    <main className={shell}>
      <TopBar title="통계" />
      <Segmented label="통계 범위" items={TABS} value={tab} onChange={setTab} strong />
      <Segmented label="세트 수" items={FILTERS} value={filter} onChange={setFilter} />
      {tab === "me" ? <PersonalStats all={all} mine={pick(all)} filter={filter} /> : <TeamStats db={db} me={me} sessions={pick(db.sessions)} />}
      <TabBar />
    </main>
  );
}
