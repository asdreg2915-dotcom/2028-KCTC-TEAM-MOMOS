/**
 * 팀 저장(동기화)의 병합 규칙. 서버와 기기가 같은 함수를 쓴다 (순수 함수, node:test 로 검사).
 *  - 기록 하나(프로필 · 세션 · 일정 · 캐릭터 · 선반 · 등급 기준)가 단위. 키 예: "s:<세션 id>"
 *  - 각 키는 마지막으로 바뀐 시각 u 를 가진다. 여러 기기 중 u 가 가장 큰 쪽이 이긴다
 *  - 지운 기록은 d 표시(삭제 표시)로 남겨, 다른 기기에서 되살아나지 않게 한다
 *  - 선반("c:")의 받은 컵은 예외: 한 번 받은 컵은 어느 기기에서든 빠지지 않게 합친다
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

function unionOwned(lists: Owned[]): Owned {
  const m = new Map<string, number>();
  for (const l of lists) for (const c of l) m.set(c.id, Math.min(m.get(c.id) ?? Infinity, c.at));
  return [...m].map(([id, at]) => ({ id, at })).sort((a, b) => a.at - b.at);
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
      const owned = snaps.filter((s) => key in s.records).map((s) => ((s.records[key] as { owned?: Owned }).owned ?? []));
      value = { ...(value as object), owned: unionOwned(owned) };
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
  for (const [k, v] of Object.entries(s.records)) if (/^(p|s|n|r|l|c|m):[\w:-]{1,80}$|^settings$/.test(k) && v && typeof v === "object") records[k] = v;
  return { records, meta };
}
