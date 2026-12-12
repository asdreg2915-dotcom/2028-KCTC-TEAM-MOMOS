// 산책 지도 실물 데이터 범위 (scripts/osm-places.mjs 의 AREAS 와 같아야 함 — tests/town.test.ts 가 검사).
// 가운데 좌표 + 가로 · 세로 반폭(m).
export const WALK_AREAS = [
  { id: "yeongdo", lat: 35.0962, lng: 129.0425, hx: 360, hy: 300 },
  { id: "oncheonjang", lat: 35.2193, lng: 129.0864, hx: 320, hy: 320 },
  { id: "marine", lat: 35.1545, lng: 129.1443, hx: 360, hy: 320 },
  { id: "domoheon", lat: 35.1437, lng: 129.1098, hx: 280, hy: 280 },
  { id: "bukhang", lat: 35.1062, lng: 129.0422, hx: 420, hy: 340 },
  { id: "oncheoncheon", lat: 35.1925, lng: 129.0951, hx: 260, hy: 560 },
] as const;

/** 범위를 위경도 상자로 (가장자리 3% 여유). [서, 남, 동, 북] */
export function areaBox(a: { lat: number; lng: number; hx: number; hy: number }): [number, number, number, number] {
  const dy = (a.hy * 1.03) / 110540;
  const dx = (a.hx * 1.03) / (111320 * Math.cos((a.lat * Math.PI) / 180));
  return [a.lng - dx, a.lat - dy, a.lng + dx, a.lat + dy];
}
