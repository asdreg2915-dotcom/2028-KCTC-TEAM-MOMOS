import { REPLY_MS } from "./duels.ts";
import type { Db, Room, Session } from "./types.ts";

/**
 * 열어 두고 시작 안 한 세션 정리 (순수 함수, 테스트 tests/idle.test.ts). 5분 안에 시작(또는 '타이머 없이 기록')을 안 누르면 삭제.
 * 화면에서는 5분이 되는 순간 사라지고(idle), 기록은 그 사람 기기가 지운다(expired → rooms.sweep).
 */
export const IDLE_MS = 5 * 60_000;
/** 주인 기기가 안 열려 있어 남은 것은 1시간 뒤 아무 기기나 지운다 (막 시작한 것을 다른 기기가 모르고 지우지 않게 넉넉히) */
const LEFT_MS = 60 * 60_000;
/** 답이 막 오고 있을 수 있어 대결은 화면에서 사라지고 30초 뒤에 지운다 */
const GRACE_MS = 30_000;

const untouched = (s: Session) => s.status === "answering" && s.submittedAt === null && s.startedAt === null && !s.untimed;

/** 시작 안 한 채 5분이 지난 답안지 */
export const idle = (s: Session, now: number) => untouched(s) && now - s.createdAt >= IDLE_MS;

/** 방이 살아 있나: 누가 시작했거나, 들어온 지 5분 안 된 사람이 기다리는 중. 아니면 '참여하기'에서도 사라진다 */
export function roomAlive(db: Pick<Db, "sessions">, room: Room, now: number) {
  return now - room.createdAt < IDLE_MS || db.sessions.some((s) => s.roomId === room.id && !idle(s, now));
}

/** 이 기기(지금 쓰는 프로필 me)가 지울 것. 없으면 null. 방은 지운 답안지가 마지막이었을 때만 같이 지운다 */
export function expired(db: Db, me: string | null, now: number) {
  const dead = db.sessions.filter((s) => idle(s, now) && (s.profileId === me || now - s.createdAt >= LEFT_MS));
  const sessions = new Set(dead.map((s) => s.id));
  const rooms = new Set(dead.flatMap((s) => (s.roomId && !db.sessions.some((o) => o.roomId === s.roomId && !sessions.has(o.id)) ? [s.roomId] : [])));
  const duels = new Set(
    db.duels
      .filter((d) => d.status === "pending" && now - d.createdAt >= (d.fromId === me || d.toId === me ? REPLY_MS + GRACE_MS : LEFT_MS))
      .map((d) => d.id),
  );
  return sessions.size || duels.size ? { sessions, rooms, duels } : null;
}
