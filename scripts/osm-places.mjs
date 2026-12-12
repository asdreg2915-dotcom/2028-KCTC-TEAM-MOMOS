// 산책 지도 실물 데이터 범위: 가운데 좌표(장소 기본 좌표와 같음) + 가로 · 세로 반폭(m).
// 넓히려면 hx · hy 를 키우고 `node scripts/osm-build.mjs <id>` 를 다시 돌린다.
export const AREAS = [
  { id: "yeongdo", lat: 35.0962, lng: 129.0425, hx: 360, hy: 300 },
  { id: "oncheonjang", lat: 35.2193, lng: 129.0864, hx: 320, hy: 320 },
  { id: "marine", lat: 35.1545, lng: 129.1443, hx: 360, hy: 320 },
  { id: "domoheon", lat: 35.1437, lng: 129.1098, hx: 280, hy: 280 },
  { id: "bukhang", lat: 35.1062, lng: 129.0422, hx: 420, hy: 340 },
  { id: "oncheoncheon", lat: 35.1925, lng: 129.0951, hx: 260, hy: 560 },
];
