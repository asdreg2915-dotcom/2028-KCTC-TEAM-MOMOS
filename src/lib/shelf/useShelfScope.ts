"use client";

import { activeProfile, useDb } from "../store";
import { realInputs } from "./realInputs";
import { scopeOf, useShelfDb } from "./store";
import { useEvaluate } from "./useEvaluate";

/** 지금 보는 선반 = 사용 중인 프로필의 실제 기록. 열 때마다 서버 판정을 받아 적는다 */
export function useShelfScope() {
  const db = useDb();
  const sdb = useShelfDb();
  const me = db ? activeProfile(db) : null;
  const scope = me?.id ?? "";
  const real = realInputs(db, sdb, me);
  const result = useEvaluate(scope, real.key, () => real.facts());
  return { loading: !db || !sdb, me, scope, state: sdb ? scopeOf(sdb, scope) : null, ...result };
}
