"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_SETTINGS } from "./grade.ts";
import { track } from "../sync/client";
import { shelfRecords } from "../sync/records.ts";
import { DEFAULT_LOOK, toLook, type Look } from "./look.ts";
import type { CupId, GradeState, Settings } from "./types.ts";

export { DEFAULT_LOOK, type Look };
export type { ShelfDb as ShelfDbShape };

/**
 * 내 선반 저장 (기기 localStorage, 기존 기록 저장과 따로). 프로필별로:
 *  - looks: 캐릭터 꾸미기 조합
 *  - scopes: 소장 컵 · 선반 6칸 · 마지막 등급. scope = 프로필 id, 데모는 'demo:<시나리오>'
 * 등급과 새 컵은 서버 판정 결과(applyResult)로만 바뀐다. 컵은 한 번 들어오면 빠지지 않는다.
 */


export interface ShelfState {
  owned: { id: CupId; at: number }[];
  /** 2단 × 3칸 = 6칸, 위 단 왼쪽부터 */
  slots: (CupId | null)[];
  grade: GradeState | null;
  /** 회수한 컵과 그 시각. 팀 저장 병합에서 다른 기기의 옛 '받음'이 되살리지 않게 */
  revoked?: { id: CupId; at: number }[];
}

export interface ShelfDb {
  version: 1;
  looks: Record<string, Look>;
  scopes: Record<string, ShelfState>;
  settings: Settings;
}

const KEY = "kctc-momos:shelf:v1";
export const EMPTY_SHELF: ShelfState = { owned: [], slots: [null, null, null, null, null, null], grade: null };
const EMPTY: ShelfDb = { version: 1, looks: {}, scopes: {}, settings: DEFAULT_SETTINGS };

let cache: ShelfDb | null = null;
const listeners = new Set<() => void>();

function load(): ShelfDb {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...(JSON.parse(raw) as ShelfDb) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function save(next: ShelfDb, stamp = true) {
  if (stamp) track(shelfRecords(load()), shelfRecords(next));
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

const update = (fn: (db: ShelfDb) => ShelfDb) => save(fn(load()));
export const loadShelf = () => load();
export const replaceShelf = (db: ShelfDb) => save(db, false);
export const restoreShelf = (db: ShelfDb) => save(db, true);

export function useShelfDb(): ShelfDb | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    load,
    () => null,
  );
}

export const loadLook = (profileId: string): Look => toLook(load().looks[profileId]);
export const scopeOf = (db: ShelfDb, scope: string): ShelfState => db.scopes[scope] ?? EMPTY_SHELF;

export function saveLook(profileId: string, look: Look) {
  update((db) => ({ ...db, looks: { ...db.looks, [profileId]: look } }));
}

export function saveSettings(settings: Settings) {
  update((db) => ({ ...db, settings }));
}

function patchScope(scope: string, fn: (s: ShelfState) => ShelfState) {
  update((db) => ({ ...db, scopes: { ...db.scopes, [scope]: fn(scopeOf(db, scope)) } }));
}

/** 데모 시나리오 처음 열 때 시작 상태 (지난 등급 · 이미 받은 컵) */
export function seedScope(scope: string, seed: Partial<ShelfState>) {
  update((db) => (db.scopes[scope] ? db : { ...db, scopes: { ...db.scopes, [scope]: { ...EMPTY_SHELF, ...seed } } }));
}

export function resetScope(scope: string) {
  update((db) => {
    const scopes = { ...db.scopes };
    delete scopes[scope];
    return { ...db, scopes };
  });
}

/** 서버 판정 결과 반영. 같은 컵은 두 번 들어오지 않는다 (요청이 겹쳐도) */
export function applyResult(scope: string, grade: GradeState | null, awarded: CupId[], revoked: CupId[] = []) {
  patchScope(scope, (s) => {
    const now = Date.now();
    const gone = new Set(revoked.filter((id) => !awarded.includes(id)));
    const kept = s.owned.filter((c) => !gone.has(c.id));
    const have = new Set(kept.map((c) => c.id));
    const fresh = [...new Set(awarded)].filter((id) => !have.has(id)).map((id) => ({ id, at: now }));
    if (!fresh.length && !gone.size && grade === null) return s;
    return {
      ...s,
      grade: grade ?? s.grade,
      owned: [...kept, ...fresh],
      slots: s.slots.map((c) => (c && gone.has(c) ? null : c)),
      revoked: gone.size ? [...(s.revoked ?? []).filter((r) => !gone.has(r.id)), ...[...gone].map((id) => ({ id, at: now }))] : s.revoked,
    };
  });
}

/** 빈 칸이나 찬 칸에 컵 놓기. 다른 칸에 있던 같은 컵은 옮겨 오고, 원래 있던 컵은 컬렉션으로 */
export function placeCup(scope: string, slot: number, cup: CupId) {
  patchScope(scope, (s) => {
    if (!s.owned.some((c) => c.id === cup)) return s;
    const slots = s.slots.map((c) => (c === cup ? null : c));
    slots[slot] = cup;
    return { ...s, slots };
  });
}

/** 칸끼리 옮기기 (차 있으면 서로 바꾼다) */
export function moveCup(scope: string, from: number, to: number) {
  patchScope(scope, (s) => {
    const slots = [...s.slots];
    [slots[from], slots[to]] = [slots[to], slots[from]];
    return { ...s, slots };
  });
}

/** 선반에서 내리기 — 컬렉션에는 남는다 */
export function removeCup(scope: string, slot: number) {
  patchScope(scope, (s) => ({ ...s, slots: s.slots.map((c, i) => (i === slot ? null : c)) }));
}
