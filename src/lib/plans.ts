"use client";

import { newId, update } from "./store";
import type { Plan, Rsvp } from "./types";

/** 캘린더 일정 · 팀 일정 참석 답 */
export function addPlan(input: Omit<Plan, "id" | "createdAt">): Plan {
  const plan: Plan = { ...input, title: input.title.trim(), id: newId(), createdAt: Date.now() };
  update((db) => ({ ...db, plans: [...db.plans, plan] }));
  return plan;
}

export function deletePlan(id: string) {
  update((db) => ({ ...db, plans: db.plans.filter((p) => p.id !== id), rsvps: db.rsvps.filter((r) => r.planId !== id) }));
}

/** 팀 일정 참석 답 (같은 답을 다시 누르면 지운다) */
export function setRsvp(planId: string, profileId: string, answer: Rsvp["answer"]) {
  const id = `${planId}:${profileId}`;
  update((db) => {
    const rest = db.rsvps.filter((r) => r.id !== id);
    const same = db.rsvps.find((r) => r.id === id)?.answer === answer;
    return { ...db, rsvps: same ? rest : [...rest, { id, planId, profileId, answer, at: Date.now() }] };
  });
}
