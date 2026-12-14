import type { ShelfDbShape } from "../shelf/store.ts";
import type { Db } from "../types.ts";

/**
 * 두 저장소(훈련 기록 · 내 선반) ↔ 기록 단위 맵. 데모 선반(scope demo:*)과 '지금 쓰는 프로필'은 기기마다 달라서 보내지 않는다.
 * 키: p 프로필 · s 세션 · n 일정 · r 참석 답(일정:프로필) · m 세션 방 · v 대결 · t 던진 원두 콩알 · l 캐릭터(프로필별) · c 선반(프로필별) · settings 등급 기준
 */
export function dbRecords(db: Db): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  for (const p of db.profiles) r[`p:${p.id}`] = p;
  for (const s of db.sessions) r[`s:${s.id}`] = s;
  for (const n of db.plans) r[`n:${n.id}`] = n;
  for (const a of db.rsvps ?? []) r[`r:${a.id}`] = a;
  for (const m of db.rooms ?? []) r[`m:${m.id}`] = m;
  for (const v of db.duels ?? []) r[`v:${v.id}`] = v;
  for (const t of db.tosses ?? []) r[`t:${t.id}`] = t;
  return r;
}

export function shelfRecords(sdb: ShelfDbShape): Record<string, unknown> {
  const r: Record<string, unknown> = { settings: sdb.settings };
  for (const [id, look] of Object.entries(sdb.looks)) r[`l:${id}`] = look;
  for (const [id, scope] of Object.entries(sdb.scopes)) if (!id.startsWith("demo:")) r[`c:${id}`] = scope;
  return r;
}

const pick = <T>(records: Record<string, unknown>, prefix: string) =>
  Object.entries(records)
    .filter(([k]) => k.startsWith(prefix))
    .map(([, v]) => v as T);

/** 병합 결과 → 훈련 기록 저장소. 지금 쓰는 프로필은 이 기기 것을 지킨다 */
export function toDb(records: Record<string, unknown>, current: Db): Db {
  const profiles = pick<Db["profiles"][number]>(records, "p:").sort((a, b) => a.createdAt - b.createdAt);
  const active = profiles.some((p) => p.id === current.activeProfileId) ? current.activeProfileId : (profiles[0]?.id ?? null);
  return {
    ...current,
    profiles,
    activeProfileId: active,
    sessions: pick<Db["sessions"][number]>(records, "s:").sort((a, b) => b.createdAt - a.createdAt),
    plans: pick<Db["plans"][number]>(records, "n:").sort((a, b) => a.createdAt - b.createdAt),
    rsvps: pick<Db["rsvps"][number]>(records, "r:"),
    rooms: pick<Db["rooms"][number]>(records, "m:").sort((a, b) => b.createdAt - a.createdAt),
    duels: pick<Db["duels"][number]>(records, "v:").sort((a, b) => b.createdAt - a.createdAt),
    tosses: pick<NonNullable<Db["tosses"]>[number]>(records, "t:").sort((a, b) => a.at - b.at),
  };
}

/** 병합 결과 → 선반 저장소. 이 기기의 데모 선반은 그대로 둔다 */
export function toShelf(records: Record<string, unknown>, current: ShelfDbShape): ShelfDbShape {
  const demo = Object.fromEntries(Object.entries(current.scopes).filter(([k]) => k.startsWith("demo:")));
  const strip = (prefix: string) =>
    Object.fromEntries(
      Object.entries(records)
        .filter(([k]) => k.startsWith(prefix))
        .map(([k, v]) => [k.slice(prefix.length), v]),
    );
  return {
    ...current,
    settings: (records.settings as ShelfDbShape["settings"]) ?? current.settings,
    looks: strip("l:") as ShelfDbShape["looks"],
    scopes: { ...(strip("c:") as ShelfDbShape["scopes"]), ...demo },
  };
}
