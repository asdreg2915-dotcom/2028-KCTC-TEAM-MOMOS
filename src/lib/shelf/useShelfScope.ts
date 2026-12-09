"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { activeProfile, useDb } from "../store";
import { demoFacts, demoPrev, SCENARIOS } from "./demo";
import { recordFacts, type FactContext } from "./facts";
import { loadLook, scopeOf, seedScope, useShelfDb } from "./store";
import { useEvaluate } from "./useEvaluate";

/**
 * 지금 보는 선반: ?demo=<시나리오> 면 데모(따로 저장), 아니면 사용 중인 프로필의 실제 기록.
 * 열 때마다 서버 판정을 받아 적는다.
 */
export function useShelfScope() {
  const params = useSearchParams();
  const db = useDb();
  const sdb = useShelfDb();
  const me = db ? activeProfile(db) : null;
  const scenario = SCENARIOS.find((s) => s.id === params.get("demo")) ?? null;
  const scope = scenario ? `demo:${scenario.id}` : (me?.id ?? "");
  const mine = db && me ? db.sessions.filter((s) => s.profileId === me.id) : [];
  const seeded = !scenario || !!sdb?.scopes[scope];

  useEffect(() => {
    if (!scenario || !sdb || sdb.scopes[scope]) return;
    const now = Date.now();
    seedScope(scope, { grade: demoPrev(scenario, now), owned: scenario.owned.map((id) => ({ id, at: now - 14 * 86_400_000 })) });
  }, [scenario, sdb, scope]);

  const ctx = (): FactContext | undefined =>
    db && sdb && me ? { profileId: me.id, plans: db.plans, rsvps: db.rsvps, look: loadLook(me.id), slots: scopeOf(sdb, me.id).slots } : undefined;
  // 기록 · 꾸미기 · 선반 · 일정이 바뀌면 다시 판정
  const extraKey = db && sdb && me ? `${JSON.stringify(sdb.looks[me.id] ?? null)}|${scopeOf(sdb, me.id).slots.join()}|${db.plans.length}|${db.rsvps.length}` : "";
  const dataKey =
    db && sdb && scope && seeded
      ? `${scope}|${mine.map((s) => `${s.id}${s.submittedAt}${s.note.length}${s.timeMs}${s.beans.join()}${s.sets.map((x) => `${x.answer}${x.pick}`).join("")}`).join()}|${extraKey}`
      : null;
  const result = useEvaluate(scope, dataKey, () => (scenario ? demoFacts(scenario, Date.now()) : recordFacts(mine, ctx())));

  return {
    loading: !db || !sdb,
    me,
    scenario,
    scope,
    query: scenario ? `?demo=${scenario.id}` : "",
    state: sdb ? scopeOf(sdb, scope) : null,
    settings: sdb?.settings ?? null,
    ...result,
  };
}
