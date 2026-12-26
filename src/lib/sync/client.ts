"use client";

import { useEffect, useSyncExternalStore } from "react";
import { loadShelf, replaceShelf, restoreShelf } from "../shelf/store";
import { loadDb, replaceDb, restoreDb } from "../store";
import { isEmpty, merge, stamp, unsent, type Entry, type Snapshot } from "./merge.ts";
import { dbRecords, shelfRecords, toDb, toShelf } from "./records.ts";

/**
 * 팀 저장: 이 기기의 기록을 서버(없으면 구글 시트)와 주고받는다. 기기에는 늘 먼저 저장하고, 앱을 연 기기는 모두 자동으로 보낸다
 * (끄기를 누른 기기만 빼고). 서버가 잠겨 있으면(SYNC_LOCK) 팀 코드를 넣은 기기만.
 * 바뀐 기록에 시각을 찍어 두고(track), 0.1초 모아서 · 화면으로 돌아올 때 · 1분마다 맞춘다.
 * 처음 한 번만 전부 주고받고, 그 뒤로는 바뀐 기록만 오간다(rev · acked). 홈 · 대기실에서는 서버에 물어보고 기다리는 요청을
 * 하나 걸어 두어(useLive), 다른 기기가 바꾸는 즉시 받는다.
 */
const KEY = "kctc-momos:sync:v1";

export interface SyncState {
  device: string;
  /** 잠긴 서버에 넣는 팀 코드 (보통은 없음) */
  team: string | null;
  /** 이 기기에서 팀 저장을 끔 */
  off: boolean;
  /** 서버가 잠겨 있어 팀 코드가 필요함 */
  needCode: boolean;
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
  cache = { device: "", team: null, off: false, needCode: false, meta: {}, last: null, backend: null, error: null, ...saved, busy: false };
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

/** 이 기기가 서버와 한 번은 맞췄거나(또는 저장을 껐거나 막혔거나) — 지금 기록을 믿어도 되는 때 */
export const syncSettled = (s: SyncState | null) => !!s && (s.off || s.last !== null || !!s.error || s.needCode);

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
const schedule = (ms = 100) => {
  if (load().off) return;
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

/** 서버가 준 판 번호: 이 판까지는 이 기기가 다 받았다. 새로고침하면 전부 다시 맞춘다 */
let rev: string | null = null;
/** 서버가 가진 것으로 확인된 기록 시각표 */
let acked: Record<string, Entry> | null = null;

interface Reply {
  snapshot?: Snapshot;
  rev?: string;
  backend?: string;
  error?: string;
  needCode?: boolean;
  needFull?: boolean;
}

const post = (body: object, signal?: AbortSignal) => fetch("/api/sync", { method: "POST", headers: headers(), body: JSON.stringify({ device: load().device, ...body }), signal });

/** 받은 것을 이 기기 기록에 합친다 (보내는 동안 바뀐 것도 지킴). 새로 온 게 없으면 화면을 건드리지 않는다 */
function take(body: Reply, sent: Snapshot | null) {
  const got = body.snapshot as Snapshot;
  // 판 번호 앞자리 = 서버 인스턴스. 다른 서버가 답했으면 그 서버가 가진 것만 다시 센다 (앞 서버에만 보낸 기록을 빠뜨리지 않게)
  const server = (r?: string | null) => r?.split("-")[0];
  const known = server(rev) === server(body.rev) ? { ...acked } : {};
  for (const part of sent ? [sent, got] : [got]) for (const k of [...Object.keys(part.records), ...Object.keys(part.meta)]) known[k] = part.meta[k] ?? { u: 0 };
  acked = known;
  rev = body.rev ?? null;
  const patch: Partial<SyncState> = { last: Date.now(), backend: body.backend ?? load().backend, error: null, needCode: false };
  if (!isEmpty(got)) {
    const merged = merge([local(), got]);
    replaceDb(toDb(merged.records, loadDb()));
    replaceShelf(toShelf(merged.records, loadShelf()));
    patch.meta = merged.meta;
  }
  set(patch);
  if (!sent && !isEmpty(unsent(local(), acked))) schedule(0);
}

/** 이번에 앱을 연 뒤 서버 기록을 받았나 (저장을 끈 기기는 늘 참) */
export const syncReceived = () => load().off || rev !== null;

let running = false;
let again = false;
export async function syncNow(): Promise<boolean> {
  if (load().off) return false;
  // 보내는 중에 또 바뀌면, 끝난 뒤 한 번 더 보낸다
  if (running) {
    again = true;
    return false;
  }
  running = true;
  set({ busy: true });
  try {
    const mine = unsent(local(), rev ? acked : null);
    const res = await post({ snapshot: mine, ...(rev ? { rev, partial: true } : {}) });
    const body: Reply = await res.json().catch(() => ({}));
    if (body.needFull) {
      // 서버가 새로 떠서 앞의 것을 모른다 → 전부 다시
      rev = acked = null;
      again = true;
      return false;
    }
    if (!res.ok) {
      set({ error: body.error ?? `저장 실패 (${res.status})`, needCode: !!body.needCode });
      return false;
    }
    take(body, mine);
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

/** 서버에 보낼 머리말 (잠긴 서버면 팀 코드) */
export function headers(): Record<string, string> {
  const team = load().team;
  return { "Content-Type": "application/json", ...(team ? { "x-team-code": team } : {}) };
}

/** 알림 · 팀 요청에 쓰는 이 기기 정보 */
export const syncIdentity = () => ({ device: load().device, off: load().off });

export function setTeam(team: string | null) {
  set({ team: team?.trim() || null, error: null, needCode: false });
  void syncNow();
}

export function setSyncOff(off: boolean) {
  set({ off, error: null });
  if (!off) void syncNow();
}

/**
 * 백업에서 되살리기: 백업에 있는데 지금 없는 기록(지워졌거나 빠진 것)만 다시 넣는다. 지금 있는 기록은 그대로 둔다.
 * 되살린 기록에는 새 시각이 찍혀 다른 기기에도 다시 퍼진다. 되살린 기록 수를 돌려준다.
 */
export async function restoreBackup(hour: string): Promise<number> {
  const res = await fetch("/api/sync", { method: "POST", headers: headers(), body: JSON.stringify({ device: load().device, restore: hour }) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `되살리기 실패 (${res.status})`);
  const now = local().records;
  const back = (body.snapshot as Snapshot).records;
  const revived = Object.keys(back).filter((k) => !(k in now));
  if (!revived.length) return 0;
  const records = { ...back, ...now };
  restoreDb(toDb(records, loadDb()));
  restoreShelf(toShelf(records, loadShelf()));
  await syncNow();
  return revived.length;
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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** 바로 받아야 하는 화면 수. 0 이 되면 기다리던 요청을 끊는다 */
let watchers = 0;
let looping = false;
let waiting: AbortController | null = null;

async function listen() {
  if (looping) return;
  looping = true;
  let fails = 0;
  while (watchers > 0) {
    const s = load();
    if (document.visibilityState !== "visible" || s.off || s.needCode) {
      await sleep(500);
      continue;
    }
    if (!rev) {
      if (!running) await syncNow();
      if (!rev) await sleep(running ? 100 : Math.min(8000, 1000 * 2 ** fails++));
      continue;
    }
    try {
      waiting = new AbortController();
      const res = await post({ wait: true, rev }, waiting.signal);
      if (!res.ok) throw new Error(String(res.status));
      take(await res.json(), null);
      fails = 0;
    } catch {
      if (watchers > 0 && document.visibilityState === "visible") await sleep(Math.min(8000, 500 * 2 ** fails++));
    }
  }
  looping = false;
}

/** 방을 기다리는 화면(홈 · 대기실 · 대결 결과)에서 다른 기기가 바꾼 것을 바로 받는다. 화면이 보일 때만 */
export function useLive(on = true) {
  useEffect(() => {
    if (!on) return;
    watchers++;
    void listen();
    const hide = () => document.visibilityState !== "visible" && waiting?.abort();
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      // 바로 다음 화면이 이어받으면 끊지 않는다
      setTimeout(() => --watchers === 0 && waiting?.abort(), 300);
    };
  }, [on]);
}
