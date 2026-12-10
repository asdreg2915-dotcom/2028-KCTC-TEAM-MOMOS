"use client";

import { useEffect, useRef, useState } from "react";
import { syncSettled, useSyncState } from "@/lib/sync/client";
import { applyResult, scopeOf, useShelfDb } from "./store";
import type { CupId, EvaluateResponse, Facts, GoalProgress } from "./types.ts";

/**
 * 선반을 열 때 서버에 판정을 부탁하고 결과를 기기에 적는다.
 * 화면은 등급 · 컵을 스스로 정하지 않는다. 새로 받은 컵은 awarded 로 알려 준다.
 */
export function useEvaluate(scope: string, dataKey: string | null, makeFacts: () => Facts) {
  const db = useShelfDb();
  const [goals, setGoals] = useState<GoalProgress[] | null>(null);
  const [awarded, setAwarded] = useState<CupId[]>([]);
  const [error, setError] = useState(false);
  const ready = !!db && dataKey !== null;
  // 컵 회수는 팀 저장에서 기록을 다 받은 뒤에만 (덜 받은 기록으로 잘못 빼지 않게)
  const settled = useRef(false);
  settled.current = syncSettled(useSyncState());

  useEffect(() => {
    if (!ready || !db) return;
    const facts = makeFacts();
    const state = scopeOf(db, scope);
    let alive = true;
    fetch("/api/shelf/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ facts, settings: db.settings, prev: state.grade, owned: state.owned.map((c) => c.id) }),
    })
      .then((r) => (r.ok ? (r.json() as Promise<EvaluateResponse>) : Promise.reject(r.status)))
      .then((res) => {
        if (!alive) return;
        applyResult(scope, res.grade, res.awarded, settled.current ? (res.revoked ?? []) : []);
        setGoals(res.goals);
        setAwarded(res.awarded);
        setError(false);
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
    // 범위(scope) · 기록이 바뀔 때만 다시 판정
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, dataKey, ready]);

  return { goals, awarded, error };
}
