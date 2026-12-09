"use client";

import { useSyncExternalStore } from "react";
import { loadShelf, replaceShelf } from "../shelf/store";
import { loadDb, replaceDb } from "../store";
import { merge, stamp, type Entry, type Snapshot } from "./merge.ts";
import { dbRecords, shelfRecords, toDb, toShelf } from "./records.ts";

/**
 * 팀 저장: 이 기기의 기록을 서버(없으면 구글 시트)와 주고받는다. 기기에는 늘 먼저 저장하고, 팀 코드를 넣은 기기만 보낸다.
 * 바뀐 기록에 시각을 찍어 두고(track), 1.5초 모아서 · 화면으로 돌아올 때 · 1분마다 맞춘다.
 */
const KEY = "kctc-momos:sync:v1";

export interface SyncState {
  device: string;
  team: string | null;
  meta: Record<string, Entry>;
  last: number | null;
  backend: string | null;
  error: string | null;
  busy: boolean;
}

let cache: SyncState | null = null;
const listeners = new Set<() => void>();

function load(): SyncState {
  if (cache) return cache;
  let saved: Partial<SyncState> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {}
  cache = { device: "", team: null, meta: {}, last: null, backend: null, error: null, ...saved, busy: false };
  if (!cache.device) cache.device = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  return cache;
}

function set(patch: Partial<SyncState>) {
  cache = { ...load(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...cache, busy: undefined }));
  } catch {}
  listeners.forEach((l) => l());
}

export function useSyncState(): SyncState | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    load,
    () => null,
  );
}

let timer: ReturnType<typeof setTimeout> | undefined;
const schedule = (ms = 1500) => {
  if (!load().team) return;
  clearTimeout(timer);
  timer = setTimeout(() => void syncNow(), ms);
};

/** 저장소가 바뀔 때마다 부른다: 바뀐 기록에 시각을 찍고 보낼 준비 */
export function track(prev: Record<string, unknown>, next: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  set({ meta: stamp(load().meta, prev, next, Date.now()) });
  schedule();
}

const local = (): Snapshot => ({ records: { ...dbRecords(loadDb()), ...shelfRecords(loadShelf()) }, meta: load().meta });

let running = false;
let again = false;
export async function syncNow(): Promise<boolean> {
  const s = load();
  if (!s.team) return false;
  // 보내는 중에 또 바뀌면, 끝난 뒤 한 번 더 보낸다
  if (running) {
    again = true;
    return false;
  }
  running = true;
  set({ busy: true });
  try {
    const res = await fetch("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-team-code": s.team },
      body: JSON.stringify({ device: s.device, snapshot: local() }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      set({ error: body.error ?? `저장 실패 (${res.status})` });
      return false;
    }
    // 보내는 동안 바뀐 것까지 합쳐서 적는다
    const merged = merge([local(), body.snapshot as Snapshot]);
    replaceDb(toDb(merged.records, loadDb()));
    replaceShelf(toShelf(merged.records, loadShelf()));
    set({ meta: merged.meta, last: Date.now(), backend: body.backend ?? null, error: null });
    return true;
  } catch {
    set({ error: "연결이 안 돼요. 기기에는 저장돼 있고, 연결되면 다시 보내요" });
    return false;
  } finally {
    running = false;
    set({ busy: false });
    if (again) {
      again = false;
      schedule(0);
    }
  }
}

/** 알림 · 팀 요청에 쓰는 이 기기 정보 */
export const syncIdentity = () => ({ team: load().team, device: load().device });

export function setTeam(team: string | null) {
  set({ team: team?.trim() || null, error: null });
  if (team) void syncNow();
}

/** 앱이 열려 있는 동안: 처음 한 번, 화면으로 돌아올 때, 다시 연결될 때, 1분마다 */
export function startSync() {
  void syncNow();
  const again = () => document.visibilityState === "visible" && schedule(300);
  document.addEventListener("visibilitychange", again);
  window.addEventListener("online", again);
  const every = setInterval(() => schedule(0), 60_000);
  return () => {
    document.removeEventListener("visibilitychange", again);
    window.removeEventListener("online", again);
    clearInterval(every);
  };
}
