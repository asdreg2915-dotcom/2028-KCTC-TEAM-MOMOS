"use client";

import { between } from "./duels";
import { itemsOf, openQuest } from "./lost";
import { loadOwnLook, saveLook, transferCup } from "./shelf/store";
import { newId, update } from "./store";
import { syncNow } from "./sync/client";
import type { Db, Duel } from "./types";

/** 대결 기록 바꾸기 (+ 다른 기기에 바로 알림) */
function patch(id: string, fn: (d: Duel) => Duel) {
  update((db) => ({ ...db, duels: db.duels.map((d) => (d.id === id ? fn(d) : d)) }));
  void syncNow();
}

/** 대결 신청. 같은 방 같은 두 사람 사이에 살아 있는 대결이 있으면 그것을 돌려준다 */
export function challenge(db: Db, roomId: string, fromId: string, toId: string, kind: Duel["kind"], stake?: Duel["stake"]): Duel {
  const had = between(db, roomId, fromId, toId);
  if (had) return had;
  const duel: Duel = { id: newId(), roomId, fromId, toId, kind, ...(kind === "steal" ? { stake: stake ?? "cup" } : {}), status: "pending", createdAt: Date.now() };
  update((d) => ({ ...d, duels: [duel, ...d.duels] }));
  void syncNow();
  return duel;
}

export const respond = (id: string, accept: boolean) => patch(id, (d) => ({ ...d, status: accept ? "accepted" : "declined", respondedAt: Date.now() }));
export const cancelDuel = (id: string) => patch(id, (d) => ({ ...d, status: "cancelled", respondedAt: Date.now() }));
export const closeDuel = (id: string) => patch(id, (d) => ({ ...d, closedAt: Date.now() }));
export const deferDuel = (id: string) => patch(id, (d) => ({ ...d, deferredAt: Date.now() }));
export const writeWish = (id: string, text: string) => patch(id, (d) => ({ ...d, wish: { text: text.trim().slice(0, 300), at: Date.now() } }));
export const spendWish = (id: string) => patch(id, (d) => ({ ...d, usedAt: Date.now() }));

/** 컵 가져오기: 진 사람 선반 → 이긴 사람 선반. 가져올 컵이 없으면 cup 없이 끝낸다 */
export function claimCup(d: Duel, winner: string, loser: string, cup: string | null) {
  if (cup) transferCup(loser, winner, cup);
  patch(d.id, (x) => ({ ...x, claim: cup ? { at: Date.now(), cup } : { at: Date.now(), none: true } }));
}

/** 착장 뺏기: 진 사람은 빼앗긴 소품을 산책 영도점에서 다 찾을 때까지 순정. wear 면 그 착장(소품)을 내 캐릭터에 입는다 (원두 색은 내 것) */
export function claimLook(d: Duel, winner: string, loser: string, wear: boolean) {
  const theirs = loadOwnLook(loser);
  if (wear) {
    saveLook(winner, { ...theirs, body: loadOwnLook(winner).body });
  }
  patch(d.id, (x) => ({ ...x, claim: { at: Date.now(), look: true, from: loser, items: itemsOf(theirs) } }));
}

/** 산책 영도점에서 빼앗긴 소품 하나를 찾음 (여러 번 빼앗겼으면 같은 소품은 한 번에) */
export function findItem(profileId: string, item: string) {
  update((db) => ({
    ...db,
    duels: db.duels.map((d) => (openQuest(d) && d.claim?.from === profileId && d.claim.items?.includes(item) && !d.found?.includes(item) ? { ...d, found: [...(d.found ?? []), item] } : d)),
  }));
  void syncNow();
}
