"use client";

import { useSyncExternalStore } from "react";
import { track } from "./sync/client";
import { dbRecords } from "./sync/records.ts";
import type { CupIndex, Db, Mark, Profile, Session, SetCount, SetRecord } from "./types";

const KEY = "kctc-momos:v1";
const EMPTY: Db = { version: 1, profiles: [], activeProfileId: null, sessions: [], plans: [], rsvps: [], rooms: [], duels: [] };

let cache: Db | null = null;
const listeners = new Set<() => void>();

function load(): Db {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? normalize({ ...EMPTY, ...(JSON.parse(raw) as Db) }) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

type LegacySet = SetRecord & { oddBean?: string; baseBean?: string };

/** 예전 형식 기록 보정: 세트별 원두 → 세션 원두 목록, pick → marks */
export function normalizeSession(s: Session): Session {
  const legacy = s.sets as LegacySet[];
  const beans =
    s.beans ??
    [...new Set(legacy.flatMap((x) => [x.oddBean, x.baseBean]).map((b) => b?.trim()).filter(Boolean))];
  return {
    ...s,
    startedAt: s.startedAt ?? null,
    timeMs: s.timeMs ?? null,
    untimed: s.untimed ?? false,
    beans: beans as string[],
    sets: legacy.map((x) => ({
      marks: x.marks ?? ([0, 1, 2].map((i) => (x.pick === i ? "o" : null)) as SetRecord["marks"]),
      pick: x.pick,
      answer: x.answer,
    })),
  };
}

function normalize(db: Db): Db {
  return { ...db, plans: db.plans ?? [], rsvps: db.rsvps ?? [], rooms: db.rooms ?? [], duels: db.duels ?? [], tosses: db.tosses ?? [], sessions: db.sessions.map(normalizeSession) };
}

/** stamp = false 는 팀 저장에서 받아 적을 때 (받은 시각을 그대로 둔다) */
function save(next: Db, stamp = true) {
  if (stamp) track(dbRecords(load()), dbRecords(next));
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장 공간이 꽉 찼거나 사생활 보호 모드: 화면 상태는 유지하고 저장만 건너뛴다
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useDb(): Db | null {
  return useSyncExternalStore(subscribe, load, () => null);
}

export function update(fn: (db: Db) => Db) {
  save(fn(load()));
}
export const loadDb = () => load();
export const replaceDb = (db: Db) => save(db, false);
/** 백업에서 되살린 것: 시각을 찍어 다른 기기에도 퍼지게 */
export const restoreDb = (db: Db) => save(db, true);

export const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const emptySet = (): SetRecord => ({
  marks: [null, null, null],
  pick: null,
  answer: null,
});

export { parseYmd, today, ymd } from "./date";

export function activeProfile(db: Db): Profile | null {
  return db.profiles.find((p) => p.id === db.activeProfileId) ?? null;
}

export function createProfile(name: string) {
  const profile: Profile = { id: newId(), name: name.trim(), createdAt: Date.now() };
  update((db) => ({
    ...db,
    profiles: [...db.profiles, profile],
    activeProfileId: profile.id,
  }));
  return profile;
}

export function setActiveProfile(id: string) {
  update((db) => ({ ...db, activeProfileId: id }));
}

export function renameProfile(id: string, name: string) {
  update((db) => ({
    ...db,
    profiles: db.profiles.map((p) => (p.id === id ? { ...p, name: name.trim() } : p)),
  }));
}

export function deleteProfile(id: string) {
  update((db) => {
    const profiles = db.profiles.filter((p) => p.id !== id);
    return {
      ...db,
      profiles,
      sessions: db.sessions.filter((s) => s.profileId !== id),
      plans: db.plans.filter((p) => p.profileId !== id),
      rsvps: db.rsvps.filter((r) => r.profileId !== id),
      rooms: db.rooms.filter((r) => r.hostId !== id),
      activeProfileId:
        db.activeProfileId === id ? (profiles[0]?.id ?? null) : db.activeProfileId,
    };
  });
}

export function createSession(input: {
  profileId: string;
  title: string;
  date: string;
  setCount: SetCount;
  roomId?: string;
}): Session {
  const session: Session = {
    id: newId(),
    ...input,
    status: "answering",
    sets: Array.from({ length: input.setCount }, emptySet),
    beans: [],
    note: "",
    createdAt: Date.now(),
    submittedAt: null,
    startedAt: null,
    timeMs: null,
    untimed: false,
  };
  update((db) => ({ ...db, sessions: [session, ...db.sessions] }));
  return session;
}

export function patchSession(id: string, fn: (s: Session) => Session) {
  update((db) => ({
    ...db,
    sessions: db.sessions.map((s) => (s.id === id ? fn(s) : s)),
  }));
}

export function patchSet(id: string, index: number, patch: Partial<SetRecord>) {
  patchSession(id, (s) => ({
    ...s,
    sets: s.sets.map((set, i) => (i === index ? { ...set, ...patch } : set)),
  }));
}

const CYCLE: Mark[] = [null, "o", "tri"];

/**
 * 칸을 누를 때마다 빈칸 → O → △ → 빈칸. 세트마다 표시는 하나: 다른 컵에 표시하면 먼저 것은 지워진다.
 * O(확신)든 △(애매)든 표시한 컵이 내 답(pick). 제출한 뒤에는 바꿀 수 없다.
 */
export function cycleMark(id: string, index: number, cup: CupIndex) {
  patchSession(id, (s) => {
    if (s.status !== "answering") return s;
    return {
      ...s,
      sets: s.sets.map((set, i) => {
        if (i !== index) return set;
        const cur = set.marks[cup] === "x" ? null : set.marks[cup];
        const next = CYCLE[(CYCLE.indexOf(cur) + 1) % CYCLE.length];
        const marks = [0, 1, 2].map((c) => (c === cup ? next : null)) as SetRecord["marks"];
        return { ...set, marks, pick: next ? cup : null };
      }),
    };
  });
}

/** 타이머 시작 (이미 시작했으면 그대로) */
export function startTimer(id: string) {
  patchSession(id, (s) => (s.startedAt ? s : { ...s, startedAt: Date.now(), untimed: false }));
}

/** 타이머 없이 기록 */
export function skipTimer(id: string) {
  patchSession(id, (s) => ({ ...s, untimed: true }));
}

/**
 * 제출 = 손 들고 "타임". 타이머가 돌고 있었으면 그 순간 시간이 멈추고 기록된다.
 * 시간은 제한 시간을 넘지 않는다. 다시 고친 뒤 제출하면 처음 기록을 지킨다.
 */
export function submitSession(id: string, limitMs: number) {
  const now = Date.now();
  patchSession(id, (s) => ({
    ...s,
    status: "submitted",
    submittedAt: s.submittedAt ?? now,
    // 대회 기록처럼 초 단위로 (버림)
    timeMs: s.timeMs ?? (s.startedAt ? Math.min(Math.floor((now - s.startedAt) / 1000) * 1000, limitMs) : null),
  }));
}

/** 기록 시간 손으로 고치기 (비우면 null) */
export function setTime(id: string, timeMs: number | null) {
  patchSession(id, (s) => ({ ...s, timeMs }));
}

export function deleteSession(id: string) {
  update((db) => ({ ...db, sessions: db.sessions.filter((s) => s.id !== id) }));
}

/** 공유받은 기록을 내 프로필 아래 사본으로 저장 */
export function importSession(shared: Session, profileId: string): Session {
  const copy: Session = { ...shared, id: newId(), profileId, createdAt: Date.now() };
  update((db) => ({ ...db, sessions: [copy, ...db.sessions] }));
  return copy;
}
