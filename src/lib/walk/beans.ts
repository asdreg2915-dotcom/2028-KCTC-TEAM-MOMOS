/**
 * 모모스커피 원두 = 공식 온라인 숍 momos.co.kr/shop 에 올라 있는 원두(2026-12-15 확인, 1kg 대용량 · 세트 · 정기구독 · 드립백 제외).
 * 사셰 파나마(20g, 파나마산 100%) 다섯 가지도 숍 상품 글 그대로(사용자 요청, week = 상품 사진의 'Week N') — 상품 사진의 회색 봉투 + 색 꼬리표 + 작은 흰 사셰를 그림으로(꼬리표 색은 사진에서 땀).
 * 이름 · 컵 노트 · 무게 · 가격 · 품절은 숍 글 그대로, 설명(desc)은 숍에 글이 있는 것만.
 * pack = 봉투 그림: sachet = 회색 봉투 + 꼬리표(band[0] 색) + 흰 사셰, band = 흰 봉투 가운데 수채 띠 세 겹(위 → 아래 색), havana = 봉투 전체 수채 + HAVANA 글자 + 흰 라벨, hills = 초록 언덕 + 남색 언덕(부산).
 * 산지 · 가공은 숍 상품 이름에 들어 있는 만큼만(따로 적힌 칸이 없음)
 */
export type BeanKind = "single" | "blend" | "decaf" | "sachet";
export type BeanPack = { style: "band" | "havana" | "hills" | "sachet"; band: [string, string, string]; dark: boolean };
export type Bean = { idx: number; name: string; short: string; kind: BeanKind; notes: string[]; sizes: string[]; price: number; soldOut?: boolean; desc?: string; pack: BeanPack; week?: number };

const v = (n: string) => `var(--pack-${n})`;
const band = (a: string, b: string, c: string, dark = false): BeanPack => ({ style: "band", band: [v(a), v(b), v(c)], dark });
const sachet = (tag: string): BeanPack => ({ style: "sachet", band: [`var(--tag-${tag})`, "var(--sachet-env)", "var(--pack-bag)"], dark: false });
const HAVANA: BeanPack = { style: "havana", band: [v("sun"), v("teal"), v("coral")], dark: false };

export const BEANS: Bean[] = [
  { idx: 7521, name: "에티오피아 알로 보나 74158 워시드", short: "알로 보나", kind: "single", notes: ["살구", "감귤류", "꿀", "루이보스차", "쥬시"], sizes: ["200g", "500g"], price: 20000, pack: band("lemon", "cream", "leaf") },
  { idx: 7503, name: "에티오피아 게샤빌리지 수마 게샤 1931 내추럴 Lot 155", short: "수마 게샤", kind: "single", notes: ["자스민", "자두", "솜사탕", "케인 슈가", "쥬시"], sizes: ["100g"], price: 27000, pack: HAVANA },
  { idx: 7499, name: "과테말라 엘 인헤르토 게이샤 클래식 워시드", short: "엘 인헤르토 게이샤", kind: "single", notes: ["화이트 플로럴", "오렌지", "케인 슈가", "백차", "은은한"], sizes: ["100g"], price: 32000, pack: HAVANA },
  { idx: 7479, name: "에티오피아 두완초 74158 내추럴", short: "두완초", kind: "single", notes: ["체리", "크랜베리", "과일 캔디", "홍차", "풍부한"], sizes: ["200g", "500g"], price: 20000, pack: band("night", "pink", "blush", true) },
  { idx: 7493, name: "코스타리카 로스 산토스 디카페인", short: "로스 산토스 디카페인", kind: "decaf", notes: ["로스티드 넛", "호박엿", "캔디", "매끄러운"], sizes: ["200g", "500g", "1kg"], price: 16000, pack: band("sky", "navy", "slate", true) },
  { idx: 7476, name: "에티오피아 알로 칠라카 74158 미니 빈즈 H", short: "알로 칠라카", kind: "single", notes: ["블루베리", "딸기", "마시멜로우", "버블껌", "생동감 있는"], sizes: ["100g"], price: 14000, soldOut: true, pack: HAVANA },
  { idx: 7458, name: "에티오피아 게샤빌리지 오마 게샤 1931 내추럴 Lot 140", short: "오마 게샤", kind: "single", notes: ["딸기", "오렌지", "자두", "다즐링", "쥬시"], sizes: ["100g"], price: 27000, soldOut: true, pack: HAVANA },
  { idx: 7449, name: "에티오피아 부르사 워시드", short: "부르사", kind: "single", notes: ["살구", "핵과류", "케인 슈가", "홍차", "라운드한"], sizes: ["200g", "500g"], price: 20000, soldOut: true, pack: band("forest", "cream", "olive", true) },
  { idx: 4243, name: "시즈널 블렌드 겨울 · 스무 번째 겨울", short: "스무 번째 겨울", kind: "blend", notes: ["체리", "오렌지", "자두", "다즐링", "라운드한"], sizes: ["200g", "500g"], price: 20000, desc: "잘 익은 체리의 향미와 오렌지의 산미, 자두의 단맛과 다즐링 홍차의 여운이 어우러진 커피", pack: band("frost", "mist", "stone") },
  { idx: 4183, name: "시즈널 블렌드 가을 · 온기", short: "온기", kind: "blend", notes: ["골든 건포도", "감", "메이플 시럽", "루이보스차", "깊은"], sizes: ["200g", "500g"], price: 24000, soldOut: true, pack: band("wheat", "honey", "amber") },
  { idx: 2486, name: "에스쇼콜라", short: "에스쇼콜라", kind: "blend", notes: ["다크 초콜릿", "묵직한", "깨끗한", "크림같은"], sizes: ["200g", "500g", "1kg"], price: 15000, pack: band("cocoa", "brick", "umber", true) },
  { idx: 2487, name: "프루티봉봉", short: "프루티봉봉", kind: "blend", notes: ["과일 캔디", "감귤류", "핵과류", "쥬시"], sizes: ["200g", "500g", "1kg"], price: 15000, pack: band("coral", "red", "orange", true) },
  { idx: 3058, name: "부산", short: "부산", kind: "blend", notes: ["로스티드 넛", "캐러멜", "건과일류", "허브"], sizes: ["200g", "500g", "1kg"], price: 15000, pack: { style: "hills", band: [v("sage"), v("pine"), v("cobalt")], dark: true } },
  { idx: 3658, name: "므쵸베리", short: "므쵸베리", kind: "blend", notes: ["믹스베리", "체리", "쥬시"], sizes: ["200g", "500g", "1kg"], price: 16000, pack: band("magenta", "wine", "plum", true) },
  { idx: 7487, name: "사셰 파나마 알티에리 알레 게이샤 RFF5 내추럴", short: "알티에리 알레", kind: "sachet", notes: ["장미", "로즈힙", "레드커런트", "애플 망고"], sizes: ["20g"], price: 17000, soldOut: true, week: 3, pack: sachet("terra") },
  { idx: 7488, name: "사셰 파나마 파나마 부케", short: "파나마 부케", kind: "sachet", notes: ["핑크 플로럴", "화이트 플로럴", "옐로우 플로럴", "복숭아", "살구"], sizes: ["20g"], price: 20000, soldOut: true, week: 4, pack: sachet("dusty") },
  { idx: 7489, name: "사셰 파나마 엘리다 로마 아리바 게이샤 DRD 워시드", short: "엘리다 로마 아리바", kind: "sachet", notes: ["화이트 플로럴", "백차", "감귤류", "살구"], sizes: ["20g"], price: 17000, week: 5, pack: sachet("lime") },
  { idx: 7490, name: "사셰 파나마 에스메랄다 카바냐 아리바 7FB 게이샤 워시드", short: "카바냐 아리바", kind: "sachet", notes: ["백합", "백도", "감귤류", "아카시아 꿀"], sizes: ["20g"], price: 21000, week: 6, pack: sachet("pink") },
  { idx: 7491, name: "사셰 파나마 에스메랄다 트라피체 4WB 게이샤 워시드", short: "트라피체 4WB", kind: "sachet", notes: ["화이트 플로럴", "오렌지", "살구", "백차"], sizes: ["20g"], price: 21000, week: 6, pack: sachet("orange") },
];

export const KIND_LABEL: Record<BeanKind, string> = { single: "싱글 오리진", blend: "블렌드", decaf: "디카페인", sachet: "사셰 파나마" };
export const shopUrl = (b: Bean) => `https://momos.co.kr/shop/?idx=${b.idx}`;
/** 필터커피로 고를 수 있는 원두 = 지금 파는(품절 아닌) 싱글 오리진(디카페인 포함, 사셰 제외) */
export const FILTER_BEANS = BEANS.filter((b) => (b.kind === "single" || b.kind === "decaf") && !b.soldOut);
export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
