import { LOOK_OPTIONS, type Look } from "./shelf/look.ts";
import type { Duel } from "./types.ts";

/**
 * 착장을 빼앗긴 사람이 산책 모모스 영도점(로스터리 안)에서 소품을 직접 찾는 규칙 (순수 함수, 테스트 tests/lost.test.ts).
 * 소품 하나 = "hat:beanie" 같은 글자. 꾸민 게 없었으면 꾸미기 상자(BOX) 하나.
 */
export const BOX = "box";
const SLOTS = ["hat", "hair", "glasses", "neck", "outfit", "hold"] as const;
export type Slot = (typeof SLOTS)[number];

export const itemsOf = (look: Look): string[] => {
  const list = SLOTS.flatMap((k) => (look[k] ? [`${k}:${look[k]}`] : []));
  return list.length ? list : [BOX];
};

export function parseItem(item: string): { slot: Slot; kind: string } | null {
  const [slot, kind] = item.split(":");
  return kind && (SLOTS as readonly string[]).includes(slot) ? { slot: slot as Slot, kind } : null;
}

export function itemName(item: string) {
  const p = parseItem(item);
  if (!p) return "꾸미기 상자";
  const items = LOOK_OPTIONS.find((o) => o.key === p.slot)?.items as [string | null, string][] | undefined;
  return items?.find(([k]) => k === p.kind)?.[1] ?? "소품";
}

const missing = (d: Duel) => (d.claim?.from ? (d.claim.items ?? []).filter((x) => !d.found?.includes(x)) : []);

/** 아직 다 못 찾은 착장 뺏기 */
export const openQuest = (d: Duel) => missing(d).length > 0;
const mine = (duels: Duel[], id: string) => duels.filter((d) => d.claim?.from === id && openQuest(d));

/** 이 사람이 아직 못 찾은 소품 (여러 번 빼앗겼으면 합쳐서) */
export const lostItems = (duels: Duel[], id: string) => [...new Set(mine(duels, id).flatMap(missing))];
/** 되찾기가 끝나기 전 전체 목록 (찾은 것 표시용) */
export const questItems = (duels: Duel[], id: string) => [...new Set(mine(duels, id).flatMap((d) => d.claim?.items ?? []))];

/** 로스터리 안에서 소품이 숨는 자리 (발 위치, 모두 입구에서 걸어갈 수 있음) */
export const SPOTS: [number, number][] = [
  [395, 640],
  [180, 745],
  [130, 1035],
  [700, 1040],
  [390, 420],
  [600, 625],
  [620, 820],
  [60, 745],
];

/** 소품마다 자리: 빼앗긴 대결마다 다르게, 같은 대결에서는 늘 같은 자리 (새로고침해도 그대로, 겹치지 않음) */
export function placeItems(duels: Duel[], id: string): { item: string; at: [number, number] }[] {
  const quests = mine(duels, id);
  let h = 7;
  for (const c of quests.map((d) => d.id).sort().join()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const spots = SPOTS.map((at) => ({ at, r: (h = (h * 1103515245 + 12345) >>> 0) })).sort((a, b) => a.r - b.r);
  const left = new Set(lostItems(duels, id));
  return questItems(duels, id).flatMap((item, i) => (left.has(item) ? [{ item, at: spots[i % spots.length].at }] : []));
}
