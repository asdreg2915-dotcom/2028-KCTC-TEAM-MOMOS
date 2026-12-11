/**
 * 캐릭터 산책 장소: 모모스커피 매장 근처 · 도모헌(안) · 북항 · 온천천.
 * 카카오 장소 검색(query) → 주소 검색(address) → 기본 좌표 순서로 찾고, 그 근처에서 가장 가까운 로드뷰를 쓴다.
 */
export type WalkPlace = {
  id: string;
  name: string;
  sub: string;
  lat: number;
  lng: number;
  query?: string;
  address?: string;
  /** 로드뷰를 찾을 반경(m) */
  radius: number;
};

export const WALK_PLACES: WalkPlace[] = [
  { id: "yeongdo", name: "영도점 근처", sub: "모모스커피 · 봉래나루로", lat: 35.0925, lng: 129.0445, query: "모모스커피 영도", address: "부산 영도구 봉래나루로 160", radius: 150 },
  { id: "oncheonjang", name: "온천장점 근처", sub: "모모스커피 본점 · 오시게로", lat: 35.2215, lng: 129.0875, query: "모모스커피 온천장", address: "부산 금정구 오시게로 20", radius: 150 },
  { id: "marine", name: "마린시티 근처", sub: "모모스커피 · 해운대 마린시티", lat: 35.1567, lng: 129.1446, query: "모모스커피 마린시티", radius: 150 },
  { id: "domoheon", name: "도모헌 안", sub: "옛 부산시장 관사 · 남천동", lat: 35.1437, lng: 129.1098, query: "도모헌", address: "부산 수영구 황령산로7번길 60", radius: 120 },
  { id: "bukhang", name: "북항", sub: "북항 친수공원", lat: 35.1062, lng: 129.0422, query: "북항 친수공원", radius: 300 },
  { id: "oncheoncheon", name: "온천천", sub: "온천천 시민공원 산책로", lat: 35.2005, lng: 129.0858, query: "온천천시민공원", radius: 300 },
];

/** 걷기 · 달리기: 다음 거리뷰 칸으로 넘어가는 간격(ms) */
export const PACE = { walk: 2200, run: 900 } as const;
export type Pace = keyof typeof PACE | "stop";

/** 한 걸음에 찾아볼 거리(m): 가까운 곳에 다음 로드뷰가 없으면 조금 더 멀리 */
export const STRIDES = [12, 22, 35] as const;

/** (lat, lng)에서 pan 방향(0 = 북, 시계 방향)으로 m 미터 앞 좌표 */
export function ahead(lat: number, lng: number, pan: number, m: number) {
  const r = (pan * Math.PI) / 180;
  return { lat: lat + (m * Math.cos(r)) / 111_320, lng: lng + (m * Math.sin(r)) / (111_320 * Math.cos((lat * Math.PI) / 180)) };
}
