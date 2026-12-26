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
 *  - scopes: 소장 컵 · 선반 9칸 · 마지막 등급. scope = 프로필 id, 데모는 'demo:<시나리오>'
 * 등급과 새 컵은 서버 판정 결과(applyResult)로만 바뀐다. 컵은 한 번 들어오면 빠지지 않는다.
 */


export interface ShelfState {
  owned: { id: CupId; at: number }[];
  /** 3단 × 3칸 = 9칸, 위 단 왼쪽부터 */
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
export const SHELF_SLOTS = 9;
export const EMPTY_SHELF: ShelfState = { owned: [], slots: Array<null>(SHELF_SLOTS).fill(null), grade: null };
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

/**
 * 대결 결과가 선반에 주는 영향 (SyncAgent 가 훈련 기록에서 계산해 넣어 준다, lib/duels)
 *  - bare: 착장을 빼앗겨 순정인 사람 → 남은 판 수. 이 동안 캐릭터는 소품 없이 그린다
 *  - lost / won: 대결로 빼앗긴 · 가져온 컵. 판정이 빼앗긴 컵을 다시 주거나 가져온 컵을 회수하지 않게
 */
type DuelFx = { bare: Map<string, number>; lost: Map<string, Set<string>>; won: Map<string, Set<string>> };
let duelFx: DuelFx = { bare: new Map(), lost: new Map(), won: new Map() };
let duelKey = "";
export function setDuelEffects(fx: DuelFx) {
  const key = JSON.stringify([[...fx.bare], [...fx.lost].map(([k, v]) => [k, [...v]]), [...fx.won].map(([k, v]) => [k, [...v]])]);
  if (key === duelKey) return;
  duelKey = key;
  duelFx = fx;
  cache = { ...load() }; // 캐릭터를 다시 그리게
  listeners.forEach((l) => l());
}
export const bareLeft = (profileId: string) => duelFx.bare.get(profileId) ?? 0;

/** 화면에 그릴 모습: 착장을 빼앗긴 동안은 원두 색만 남긴 순정 */
export const loadLook = (profileId: string): Look => {
  const look = toLook(load().looks[profileId]);
  return duelFx.bare.has(profileId) ? { ...DEFAULT_LOOK, body: look.body } : look;
};
/** 저장된 원래 모습 (꾸미기 화면 · 착장 뺏어 입기) */
export const loadOwnLook = (profileId: string): Look => toLook(load().looks[profileId]);
/** 예전에 6칸으로 저장된 선반은 빈 칸을 이어 붙인다 (올려 둔 컵 자리는 그대로) */
export const scopeOf = (db: ShelfDb, scope: string): ShelfState => {
  const s = db.scopes[scope] ?? EMPTY_SHELF;
  return s.slots.length >= SHELF_SLOTS ? s : { ...s, slots: Array.from({ length: SHELF_SLOTS }, (_, i) => s.slots[i] ?? null) };
};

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
    const won = duelFx.won.get(scope);
    const lost = duelFx.lost.get(scope);
    awarded = awarded.filter((id) => !lost?.has(id));
    const gone = new Set(revoked.filter((id) => !awarded.includes(id) && !won?.has(id)));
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

/** 대결로 컵 가져오기: 진 사람 선반에서 빼고(회수 표시) 이긴 사람에게 넣는다 */
export function transferCup(from: string, to: string, cup: CupId) {
  const now = Date.now();
  update((db) => {
    const a = scopeOf(db, from);
    const b = scopeOf(db, to);
    return {
      ...db,
      scopes: {
        ...db.scopes,
        [from]: { ...a, owned: a.owned.filter((c) => c.id !== cup), slots: a.slots.map((c) => (c === cup ? null : c)), revoked: [...(a.revoked ?? []).filter((r) => r.id !== cup), { id: cup, at: now }] },
        [to]: b.owned.some((c) => c.id === cup) ? b : { ...b, owned: [...b.owned, { id: cup, at: now }], revoked: (b.revoked ?? []).filter((r) => r.id !== cup) },
      },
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
