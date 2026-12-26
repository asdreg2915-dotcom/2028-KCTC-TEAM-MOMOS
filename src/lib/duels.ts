/**
 * 대결: 대기실에서 같은 방 한 사람에게 신청 → 수락하면 그 세션 결과로 승부.
 * 이긴 사람 = 맞힌 세트가 많은 쪽, 같으면 시간이 짧은 쪽, 시간도 같으면 무승부.
 * 두 사람 답안지가 모두 채점을 끝내야 결과가 난다 (어느 기기에서 계산해도 같은 결과).
 *  - 아이템 뺏기 · 착장: 진 사람은 산책 영도점에서 빼앗긴 소품을 다 찾을 때까지 순정(소품 없음)이고 꾸미기를 못 한다 (lib/lost)
 *  - 아이템 뺏기 · 컵: 이긴 사람이 진 사람의 컵 하나를 골라 가져온다
 *  - 소원 내기: 이긴 사람이 소원을 적는다 (바로 또는 나중에). 들어주면 '소진 완료'
 * 이 파일은 순수 함수만 둔다 (테스트 tests/duels.test.ts). 저장은 lib/duelOps.
 */
import { lostItems, openQuest } from "./lost.ts";
import { score } from "./score.ts";
import type { Db, Duel, Session } from "./types.ts";

/** 예전 규칙(소품 목록이 없는 옛 기록): 끝낸 세션 2판 동안 순정 */
const BARE_SESSIONS = 2;

/** 순정인 사람: items = 아직 못 찾은 소품 수, plays = 예전 규칙으로 남은 판 수 */
export interface Bare {
  items: number;
  plays: number;
}

export type DuelResult =
  | { state: "waiting" }
  | { state: "playing" }
  | { state: "draw"; a: Side; b: Side }
  | { state: "decided"; winner: Side; loser: Side };

export interface Side {
  id: string;
  correct: number;
  total: number;
  timeMs: number | null;
}

const sessionOf = (db: Db, d: Duel, profileId: string): Session | undefined =>
  db.sessions.find((s) => s.roomId === d.roomId && s.profileId === profileId);

function side(s: Session | undefined): Side | null {
  if (!s || s.status !== "submitted") return null;
  const sc = score(s);
  return sc.done ? { id: s.profileId, correct: sc.correct, total: sc.total, timeMs: s.timeMs } : null;
}

export function duelResult(db: Db, d: Duel): DuelResult {
  if (d.status !== "accepted") return { state: "waiting" };
  const a = side(sessionOf(db, d, d.fromId));
  const b = side(sessionOf(db, d, d.toId));
  if (!a || !b) return { state: "playing" };
  if (a.correct !== b.correct) return a.correct > b.correct ? { state: "decided", winner: a, loser: b } : { state: "decided", winner: b, loser: a };
  const ta = a.timeMs ?? Infinity;
  const tb = b.timeMs ?? Infinity;
  if (ta === tb) return { state: "draw", a, b };
  return ta < tb ? { state: "decided", winner: a, loser: b } : { state: "decided", winner: b, loser: a };
}

/**
 * 방이 지워졌거나 두 사람 중 누구든 그 방 답안지를 지웠으면, 아직 보상(컵 · 착장 · 소원)을 안 받은 대결은 없던 일.
 * 화면에서는 이 대결을 보이지 않는다 (이미 가져간 컵 · 착장은 그대로)
 */
export const gone = (db: Db, d: Duel) =>
  !d.claim && !d.wish && !d.usedAt && (!db.rooms.some((r) => r.id === d.roomId) || !sessionOf(db, d, d.fromId) || !sessionOf(db, d, d.toId));
/** 답(수락 · 거절)이 5분 없으면 신청은 사라진다 */
export const REPLY_MS = 5 * 60_000;
export const unanswered = (d: Duel, now: number) => d.status === "pending" && now - d.createdAt >= REPLY_MS;

export const liveDuels = (db: Db, now = Date.now()) => db.duels.filter((d) => !gone(db, d) && !unanswered(d, now));

/** 같은 방 두 사람 사이에 살아 있는 대결 (신청 중 · 진행 중) */
export const between = (db: Db, roomId: string, x: string, y: string) =>
  liveDuels(db).find((d) => d.roomId === roomId && (d.status === "pending" || d.status === "accepted") && ((d.fromId === x && d.toId === y) || (d.fromId === y && d.toId === x)));

/** 착장을 빼앗겨 순정인 사람 → 풀리려면 남은 것 */
export function bareProfiles(db: Db): Map<string, Bare> {
  const out = new Map<string, Bare>();
  for (const d of db.duels) if (openQuest(d)) out.set(d.claim!.from!, { items: lostItems(db.duels, d.claim!.from!).length, plays: 0 });
  for (const d of db.duels) {
    if (d.kind !== "steal" || d.stake !== "look" || !d.claim?.look || d.claim.items) continue;
    const r = duelResult(db, d);
    if (r.state !== "decided") continue;
    const loser = r.loser.id;
    const after = db.sessions.filter((s) => s.profileId === loser && s.status === "submitted" && (s.submittedAt ?? 0) > d.claim!.at).length;
    const left = BARE_SESSIONS - after;
    if (left > 0 && !out.get(loser)?.items) out.set(loser, { items: 0, plays: Math.max(out.get(loser)?.plays ?? 0, left) });
  }
  return out;
}

/** 대결로 오간 컵: lost = 빼앗긴 컵(판정이 다시 주지 않게), won = 가져온 컵(조건이 안 맞아도 회수하지 않게) */
export function cupTrades(db: Db): { lost: Map<string, Set<string>>; won: Map<string, Set<string>> } {
  const lost = new Map<string, Set<string>>();
  const won = new Map<string, Set<string>>();
  const add = (m: Map<string, Set<string>>, k: string, v: string) => m.set(k, new Set([...(m.get(k) ?? []), v]));
  for (const d of db.duels) {
    if (!d.claim?.cup) continue;
    const r = duelResult(db, d);
    if (r.state !== "decided") continue;
    add(lost, r.loser.id, d.claim.cup);
    add(won, r.winner.id, d.claim.cup);
  }
  return { lost, won };
}

/** 이긴 사람이 아직 받을 것을 안 받았나 */
export function needsClaim(d: Duel, r: DuelResult, me: string) {
  if (r.state !== "decided" || r.winner.id !== me) return false;
  return d.kind === "steal" ? !d.claim : !d.wish;
}

/** 목록에서 치워도 되는 대결 (끝났고 하루 지난 것) */
export function finished(d: Duel, r: DuelResult, now: number) {
  if (d.status === "declined" || d.status === "cancelled") return now - (d.respondedAt ?? d.createdAt) > 86_400_000;
  if (d.closedAt) return true;
  if (d.kind === "wish" && d.usedAt) return now - d.usedAt > 86_400_000;
  if (openQuest(d)) return false;
  if (d.kind === "steal" && d.claim) return now - d.claim.at > 86_400_000;
  return false;
}

export const KIND_NAME = { steal: "아이템 뺏기", wish: "소원 내기" } as const;
export const STAKE_NAME = { look: "캐릭터 착장", cup: "컵" } as const;
export const duelName = (d: Duel) => (d.kind === "steal" ? `${KIND_NAME.steal} · ${STAKE_NAME[d.stake ?? "cup"]}` : KIND_NAME.wish);
