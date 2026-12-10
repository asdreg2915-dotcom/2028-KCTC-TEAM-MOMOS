import type { Db, Profile } from "../types";
import { recordFacts } from "./facts";
import { loadLook, scopeOf, type ShelfDbShape } from "./store";

/**
 * 실제 프로필의 판정 입력: 기록 · 꾸미기 · 선반 · 일정. key 가 바뀔 때만 다시 판정한다.
 * 내 선반 화면과 홈(세션 끝나고 바로 컵 주기)이 같이 쓴다.
 */
export function realInputs(db: Db | null, sdb: ShelfDbShape | null, me: Profile | null) {
  if (!db || !sdb || !me) return { key: null, facts: () => recordFacts([]) };
  const mine = db.sessions.filter((s) => s.profileId === me.id);
  const slots = scopeOf(sdb, me.id).slots;
  const extra = `${JSON.stringify(sdb.looks[me.id] ?? null)}|${slots.join()}|${db.plans.length}|${db.rsvps.length}`;
  const key = `${me.id}|${mine.map((s) => `${s.id}${s.submittedAt}${s.note.length}${s.timeMs}${s.beans.join()}${s.sets.map((x) => `${x.answer}${x.pick}${x.marks.join("")}`).join("")}`).join()}|${extra}`;
  return {
    key,
    facts: () => recordFacts(mine, { profileId: me.id, plans: db.plans, rsvps: db.rsvps, look: loadLook(me.id), slots }),
  };
}
