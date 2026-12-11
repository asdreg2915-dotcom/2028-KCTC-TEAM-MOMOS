/**
 * 캐릭터 산책 장소: 모모스커피 매장 근처 · 도모헌(안) · 북항 · 온천천.
 * 주소가 있으면 구글 지오코딩으로 먼저 찾고(지오코딩 API를 켠 열쇠일 때), 아니면 좌표 근처에서 가장 가까운 거리뷰를 쓴다.
 */
export type WalkPlace = {
  id: string;
  name: string;
  sub: string;
  lat: number;
  lng: number;
  address?: string;
  /** 건물 안 · 정원 사진(실내 · 360 사진)까지 찾을지. 아니면 바깥 도로 거리뷰만 */
  inside?: boolean;
  /** 거리뷰를 찾을 반경(m) */
  radius: number;
};

export const WALK_PLACES: WalkPlace[] = [
  { id: "yeongdo", name: "영도점 근처", sub: "모모스커피 · 봉래나루로", lat: 35.0925, lng: 129.0445, address: "부산 영도구 봉래나루로 160", radius: 250 },
  { id: "oncheonjang", name: "온천장점 근처", sub: "모모스커피 본점 · 오시게로", lat: 35.2215, lng: 129.0875, address: "부산 금정구 오시게로 20", radius: 250 },
  { id: "marine", name: "마린시티 근처", sub: "모모스커피 · 해운대 마린시티", lat: 35.1567, lng: 129.1446, radius: 350 },
  { id: "domoheon", name: "도모헌 안", sub: "옛 부산시장 관사 · 남천동", lat: 35.1437, lng: 129.1098, address: "부산 수영구 황령산로7번길 60", inside: true, radius: 200 },
  { id: "bukhang", name: "북항", sub: "북항 친수공원", lat: 35.1062, lng: 129.0422, radius: 400 },
  { id: "oncheoncheon", name: "온천천", sub: "온천천 시민공원 산책로", lat: 35.2005, lng: 129.0858, radius: 400 },
];

/** 걷기 · 달리기: 다음 거리뷰 칸으로 넘어가는 간격(ms) */
export const PACE = { walk: 2200, run: 900 } as const;
export type Pace = keyof typeof PACE | "stop";

/** 지금 보는 방향(heading)에 가장 가까운 길 하나. 길이 없으면 null */
export function nextLink<T extends { heading: number }>(links: T[], heading: number): T | null {
  let best: T | null = null;
  let gap = 999;
  for (const l of links) {
    const d = Math.abs((((l.heading - heading) % 360) + 540) % 360 - 180);
    if (d < gap) {
      gap = d;
      best = l;
    }
  }
  return best;
}
