import type { Look } from "../shelf/look.ts";
import type { Ride } from "./ride.ts";
import { DUO, SOLO } from "./babble.ts";

/**
 * 같은 동네를 걷는 팀원(동시 접속). 자리는 저장하지 않고 서버 메모리에만 두었다가 GONE_MS 뒤 사라짐.
 * say = 지금 하는 혼잣말 번호(SOLO), talk = 말을 건 상대 · 대본 번호(DUO) · 몇 째 줄
 */
export type Talk = { to: string; script: number; n: number };
export type Walker = { id: string; name: string; level: number; look: Look; x: number; y: number; back: boolean; ride: Ride; sit: boolean; say: number | null; talk: Talk | null };

export const GONE_MS = 6000;
const RIDES = ["walk", "run", "bike", "board"];
const LOOK_KEYS = ["body", "hat", "hair", "glasses", "neck", "outfit", "hold"] as const;

const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null);
const text = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.slice(0, max) : null);

/** 받은 것 검사: 모양이 맞지 않으면 null (그림 이름은 짧은 영문만 → 화면은 모르는 이름을 그리지 않음) */
export function validWalker(raw: unknown): Walker | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const [id, name] = [text(r.id, 60), text(r.name, 20)];
  const [x, y] = [num(r.x, 0, 20000), num(r.y, 0, 20000)];
  if (!id || !name || x === null || y === null) return null;
  const l = (r.look ?? {}) as Record<string, unknown>;
  const look = Object.fromEntries(LOOK_KEYS.map((k) => [k, typeof l[k] === "string" && /^[a-z-]{1,20}$/.test(l[k] as string) ? l[k] : null])) as unknown as Look;
  if (!look.body) look.body = "medium";
  const t = r.talk as Record<string, unknown> | null | undefined;
  const to = text(t?.to, 60);
  const say = num(r.say, 0, SOLO.length - 1);
  return {
    id, name, look, x, y,
    level: Math.round(num(r.level, 1, 100) ?? 1),
    back: r.back === true,
    ride: (RIDES.includes(r.ride as string) ? r.ride : "walk") as Ride,
    sit: r.sit === true,
    say: say === null ? null : Math.round(say),
    talk: to ? { to, script: Math.round(num(t?.script, 0, DUO.length - 1) ?? 0), n: Math.round(num(t?.n, 0, 20) ?? 0) } : null,
  };
}

/** 서버가 돌려주는 것: age = 이 소식이 몇 ms 전 것인지 */
export type Heard = Walker & { age: number };
/** 소식이 이만큼 끊기기 전까지는 화면에 남겨 둠 */
export const KEEP_MS = 4500;

/**
 * 받은 목록을 지금까지 본 것과 합침(깜빡임 막기): 서버 인스턴스가 여럿이면 한두 번 빠지거나 옛 자리를 받을 수 있어,
 * 빠진 사람은 KEEP_MS 동안 남겨 두고 더 옛 소식은 버림. seen 을 고치고, 지금 보여 줄 사람들을 id 순으로 돌려줌
 */
export function mergeHeard(seen: Map<string, { w: Walker; at: number }>, list: Heard[], now: number): Walker[] {
  for (const { age, ...w } of list) {
    const at = now - age;
    if (at >= (seen.get(w.id)?.at ?? -Infinity)) seen.set(w.id, { w, at });
  }
  for (const [id, v] of seen) if (now - v.at > KEEP_MS) seen.delete(id);
  return [...seen.values()].map((v) => v.w).sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** 장소마다 지금 있는 사람들(서버 인스턴스 메모리) */
export class Crowded {
  private rooms = new Map<string, Map<string, { w: Walker; at: number }>>();
  /** 내 자리를 적고 같은 장소의 다른 사람을 돌려줌 */
  put(place: string, w: Walker, now: number): Heard[] {
    this.leave(w.id, place);
    const room = this.rooms.get(place) ?? new Map();
    this.rooms.set(place, room);
    if (room.size < 60 || room.has(w.id)) room.set(w.id, { w, at: now });
    for (const [id, v] of room) if (now - v.at > GONE_MS) room.delete(id);
    return [...room.values()].filter((v) => v.w.id !== w.id).map((v) => ({ ...v.w, age: now - v.at }));
  }
  /** 나감(except = 이 장소만 빼고 모두에서) */
  leave(id: string, except?: string) {
    for (const [p, room] of this.rooms) {
      if (p !== except) room.delete(id);
      if (!room.size) this.rooms.delete(p);
    }
  }
}
