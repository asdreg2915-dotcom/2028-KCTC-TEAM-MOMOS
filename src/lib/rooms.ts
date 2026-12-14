"use client";

import { activeProfile, createSession, newId, today, update } from "./store";
import { syncNow } from "./sync/client";
import type { Db, LobbyMapId, Room, Session, SetCount } from "./types";

/**
 * 세션 방: 한 명이 '세션 만들기'를 누르면 방이 생기고, 다른 기기 홈 위에 '참여하기'가 뜬다.
 * 들어온 사람마다 자기 답안지(같은 roomId)를 갖고, 시작·제출(타임)은 각자 누른다 — 기기마다 지연이 달라서.
 * 같은 roomId 답안지 = 같은 세션 → 팀 통계 순위를 이걸로 묶는다.
 */
export const ROOM_OPEN_MS = 3 * 3_600_000;

export const isOpen = (r: Room, now: number) => !r.closedAt && r.date === today() && now - r.createdAt < ROOM_OPEN_MS;

export type MemberState = "waiting" | "solving" | "done";
export interface Member {
  session: Session;
  state: MemberState;
}

export function members(db: Db, roomId: string): Member[] {
  return db.sessions
    .filter((s) => s.roomId === roomId)
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((s) => ({
      session: s,
      state: s.status === "submitted" || s.submittedAt !== null ? "done" : s.startedAt !== null || s.untimed ? "solving" : "waiting",
    }));
}

/** 내가 아직 안 들어간 열린 방 (최근 것부터) */
export function joinable(db: Db, profileId: string, now: number): Room[] {
  const mine = new Set(db.sessions.filter((s) => s.profileId === profileId && s.roomId).map((s) => s.roomId));
  return db.rooms.filter((r) => isOpen(r, now) && !mine.has(r.id) && db.profiles.some((p) => p.id === r.hostId));
}

/** 내가 열어 두고 아직 제출 안 한 방의 내 답안지 (한 사람이 한 번에 방 하나만) */
export function myOpenRoom(db: Db, hostId: string, now: number): Session | null {
  const rooms = new Set(db.rooms.filter((r) => r.hostId === hostId && isOpen(r, now)).map((r) => r.id));
  return db.sessions.find((s) => s.profileId === hostId && s.roomId && rooms.has(s.roomId) && s.status === "answering") ?? null;
}

/** 세션 만들기: 방 + 만든 사람의 답안지 */
export function createRoom(hostId: string, setCount: SetCount): Session {
  const room: Room = { id: newId(), hostId, setCount, date: today(), createdAt: Date.now(), closedAt: null };
  update((db) => ({ ...db, rooms: [room, ...db.rooms] }));
  const s = createSession({ profileId: hostId, title: "", date: room.date, setCount, roomId: room.id });
  void syncNow(); // 다른 기기에 바로 알린다 (모아 보내기 1.5초를 기다리지 않음)
  return s;
}

/** 참여하기: 이미 들어가 있으면 그 답안지 */
export function joinRoom(db: Db, room: Room, profileId: string): Session {
  const had = db.sessions.find((s) => s.roomId === room.id && s.profileId === profileId);
  if (had) return had;
  const s = createSession({ profileId, title: "", date: room.date, setCount: room.setCount, roomId: room.id });
  void syncNow();
  return s;
}

export function closeRoom(id: string) {
  update((db) => ({ ...db, rooms: db.rooms.map((r) => (r.id === id ? { ...r, closedAt: Date.now() } : r)) }));
}

/** 방 문제 원두 적기: 방 기록 + 내 답안지. 다른 사람 답안지는 각자 기기가 받아서 맞춘다 (adoptRoomBeans) */
export function setRoomBeans(sessionId: string, beans: string[]) {
  update((db) => {
    const roomId = db.sessions.find((s) => s.id === sessionId)?.roomId;
    return {
      ...db,
      rooms: roomId ? db.rooms.map((r) => (r.id === roomId ? { ...r, beans } : r)) : db.rooms,
      sessions: db.sessions.map((s) => (s.id === sessionId ? { ...s, beans } : s)),
    };
  });
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * 방에서 누가 원두를 적으면 (팀 저장으로 방 기록이 들어오면) 이 기기 프로필들의 답안지에 그 원두를 넣는다.
 * 각자 자기 답안지만 고쳐서, 다른 사람의 노트 등을 덮어쓸 일이 없다.
 */
export function adoptRoomBeans(db: Db) {
  const me = activeProfile(db)?.id;
  const stale = db.sessions.filter((s) => {
    if (!s.roomId || s.profileId !== me) return false;
    const beans = db.rooms.find((r) => r.id === s.roomId)?.beans;
    return !!beans && !same(beans, s.beans);
  });
  if (!stale.length) return;
  const ids = new Set(stale.map((s) => s.id));
  update((d) => ({
    ...d,
    sessions: d.sessions.map((s) => (ids.has(s.id) ? { ...s, beans: d.rooms.find((r) => r.id === s.roomId)?.beans ?? s.beans } : s)),
  }));
}

/** 대기실 맵 고르기(방장): 모모스커피 네 지점 */
export function setRoomMap(id: string, map: LobbyMapId) {
  update((db) => ({ ...db, rooms: db.rooms.map((r) => (r.id === id ? { ...r, map } : r)) }));
  void syncNow();
}

/** 던진 콩알은 1분만 남김(그 뒤엔 지워서 기록이 쌓이지 않게) */
export const TOSS_KEEP_MS = 60_000;

/** 원두 콩알 던지기: 기록 하나(키 t:)로 바로 보내서 다른 기기 대기실에 날아가는 모습이 뜬다 */
export function tossBean(roomId: string, fromId: string, toId: string) {
  const now = Date.now();
  update((db) => ({
    ...db,
    tosses: [...(db.tosses ?? []).filter((t) => now - t.at < TOSS_KEEP_MS), { id: newId(), roomId, fromId, toId, at: now }],
  }));
  void syncNow();
}
