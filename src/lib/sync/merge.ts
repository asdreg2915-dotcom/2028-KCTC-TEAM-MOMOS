/**
 * 팀 저장(동기화)의 병합 규칙. 서버와 기기가 같은 함수를 쓴다 (순수 함수, node:test 로 검사).
 *  - 기록 하나(프로필 · 세션 · 일정 · 캐릭터 · 선반 · 등급 기준)가 단위. 키 예: "s:<세션 id>"
 *  - 각 키는 마지막으로 바뀐 시각 u 를 가진다. 여러 기기 중 u 가 가장 큰 쪽이 이긴다
 *  - 지운 기록은 d 표시(삭제 표시)로 남겨, 다른 기기에서 되살아나지 않게 한다
 *  - 선반("c:")의 받은 컵은 예외: 기기마다 받은 컵을 합친다. 단 회수 표시(revoked)보다 먼저 받은 것은 빠진다
 *    (기록을 지워 컵을 회수하면 다른 기기의 옛 '받음'이 되살리지 않게, 회수 뒤 다시 받으면 다시 들어온다)
 */
export interface Entry {
  u: number;
  d?: 1;
}

export interface Snapshot {
  records: Record<string, unknown>;
  meta: Record<string, Entry>;
}

export const EMPTY_SNAPSHOT: Snapshot = { records: {}, meta: {} };

type Owned = { id: string; at: number }[];

type Shelf = { owned?: Owned; revoked?: Owned; slots?: (string | null)[] };

/** 받은 컵 합치기: 회수 시각은 가장 늦은 것, 받은 컵은 그 뒤에 받은 것만 (가장 이른 시각) */
export function mergeShelf(values: Shelf[], base: Shelf): Shelf {
  const revoked = new Map<string, number>();
  for (const v of values) for (const r of v.revoked ?? []) revoked.set(r.id, Math.max(revoked.get(r.id) ?? 0, r.at));
  const owned = new Map<string, number>();
  for (const v of values)
    for (const c of v.owned ?? []) if (c.at > (revoked.get(c.id) ?? -Infinity)) owned.set(c.id, Math.min(owned.get(c.id) ?? Infinity, c.at));
  const out: Shelf = { ...base, owned: [...owned].map(([id, at]) => ({ id, at })).sort((a, b) => a.at - b.at) };
  if (revoked.size) out.revoked = [...revoked].map(([id, at]) => ({ id, at }));
  if (Array.isArray(base.slots)) out.slots = base.slots.map((c) => (c && owned.has(c) ? c : null));
  return out;
}

export function merge(snaps: Snapshot[]): Snapshot {
  const keys = new Set(snaps.flatMap((s) => [...Object.keys(s.records), ...Object.keys(s.meta)]));
  const out: Snapshot = { records: {}, meta: {} };
  for (const key of keys) {
    let best: { u: number; d: boolean; value: unknown } | null = null;
    for (const s of snaps) {
      const has = key in s.records;
      const m = s.meta[key];
      if (!has && !m?.d) continue;
      const c = { u: m?.u ?? 0, d: !has, value: s.records[key] };
      // 시각이 같으면 남아 있는 쪽을 고른다 (실수로 지워지는 것보다 남는 게 낫다)
      if (!best || c.u > best.u || (c.u === best.u && best.d && !c.d)) best = c;
    }
    if (!best) continue;
    if (best.d) {
      out.meta[key] = { u: best.u, d: 1 };
      continue;
    }
    let value = best.value;
    if (key.startsWith("c:")) {
      value = mergeShelf(
        snaps.filter((s) => key in s.records).map((s) => s.records[key] as Shelf),
        value as Shelf,
      );
    }
    out.records[key] = value;
    out.meta[key] = { u: best.u };
  }
  return out;
}

/** 바뀐 키에 시각을 찍는다: 새로 생기거나 내용이 달라지면 u = now, 없어지면 삭제 표시 */
export function stamp(meta: Record<string, Entry>, prev: Record<string, unknown>, next: Record<string, unknown>, now: number) {
  const out = { ...meta };
  for (const [k, v] of Object.entries(next)) if (!(k in prev) || JSON.stringify(prev[k]) !== JSON.stringify(v)) out[k] = { u: now };
  for (const k of Object.keys(prev)) if (!(k in next)) out[k] = { u: now, d: 1 };
  return out;
}

/** 서버가 받는 문서 검사 (형식이 틀리면 null) */
export function validSnapshot(x: unknown): Snapshot | null {
  const s = x as Snapshot;
  if (!s || typeof s !== "object" || typeof s.records !== "object" || typeof s.meta !== "object" || !s.records || !s.meta) return null;
  const meta: Record<string, Entry> = {};
  for (const [k, e] of Object.entries(s.meta)) if (typeof e?.u === "number") meta[k] = e.d ? { u: e.u, d: 1 } : { u: e.u };
  const records: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s.records)) if (/^(p|s|n|r|l|c|m|v|t):[\w:-]{1,80}$|^settings$/.test(k) && v && typeof v === "object") records[k] = v;
  return { records, meta };
}
