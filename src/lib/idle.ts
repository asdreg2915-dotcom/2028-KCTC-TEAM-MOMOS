import type { Db, Room, Session } from "./types.ts";

/**
 * 열어 두고 시작 안 한 세션 정리 (순수 함수, 테스트 tests/idle.test.ts).
 * 답안지를 연 지 10분 안에 시작(또는 '타이머 없이 기록')을 안 누르면 홈 '진행 중'에서 사라진다. 지우는 게 아니라 숨기기만 한다:
 * 대기실에 그대로 있던 사람은 늦게라도 시작할 수 있고, 시작하면 다시 보인다.
 */
export const IDLE_MS = 10 * 60_000;

const untouched = (s: Session) => s.status === "answering" && s.submittedAt === null && s.startedAt === null && !s.untimed;

/** 시작 안 한 채 10분이 지난 답안지 */
export const idle = (s: Session, now: number) => untouched(s) && now - s.createdAt >= IDLE_MS;

/** 방이 살아 있나: 누가 시작했거나, 들어온 지 10분 안 된 사람이 기다리는 중. 아니면 '참여하기'에서도 사라진다 */
export function roomAlive(db: Pick<Db, "sessions">, room: Room, now: number) {
  return now - room.createdAt < IDLE_MS || db.sessions.some((s) => s.roomId === room.id && !idle(s, now));
}
