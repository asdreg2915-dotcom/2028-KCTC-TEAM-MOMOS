/**
 * 캐릭터 꾸미기 조합. 원두 색은 로스팅 정도로 부른다 (약배전 · 중배전 · 강배전).
 * 예전 저장값(body latte/mocha/cream, beret, ribbon, apron)은 toLook 이 새 이름으로 옮긴다.
 */
export interface Look {
  body: "light" | "medium" | "dark";
  /** cap-ivory · bandana-head · earrings · curly · tiny · jacket-sky · trophy · uniform-ivory · glass · demi · togo · hoatte 는 산책 로스터리 NPC · 받은 음료 전용(꾸미기 목록엔 없음, toLook 이 걸러 냄) */
  hat: null | "beret-oat" | "beret-berry" | "beanie" | "straw" | "cap-ivory" | "bandana-head";
  hair: null | "ribbon-coral" | "ribbon-mint" | "flower" | "cherry" | "earrings" | "curly";
  glasses: null | "round" | "square" | "sun" | "tiny";
  neck: null | "scarf" | "bowtie" | "bandana";
  outfit: null | "apron-denim" | "apron-linen" | "stripe" | "vest" | "uniform-ivory" | "jacket-sky";
  hold: null | "spoon" | "cup" | "kettle" | "bag" | "glass" | "demi" | "togo" | "hoatte" | "trophy";
}

export const DEFAULT_LOOK: Look = { body: "medium", hat: null, hair: null, glasses: null, neck: null, outfit: null, hold: null };

type Item<K extends keyof Look> = [Look[K], string];
type Option = { [K in keyof Look]: { key: K; label: string; items: Item<K>[] } }[keyof Look];

/** 꾸미기 화면 순서 그대로 */
export const LOOK_OPTIONS: Option[] = [
  { key: "body", label: "원두 로스팅", items: [["light", "약배전"], ["medium", "중배전"], ["dark", "강배전"]] },
  { key: "hat", label: "모자", items: [[null, "없음"], ["beret-oat", "오트 베레모"], ["beret-berry", "베리 베레모"], ["beanie", "니트 비니"], ["straw", "밀짚모자"]] },
  { key: "hair", label: "머리 장식", items: [[null, "없음"], ["ribbon-coral", "코랄 리본"], ["ribbon-mint", "민트 리본"], ["flower", "커피꽃"], ["cherry", "커피 체리"]] },
  { key: "glasses", label: "안경", items: [[null, "없음"], ["round", "동그란 안경"], ["square", "네모난 안경"], ["sun", "선글라스"]] },
  { key: "neck", label: "목 장식", items: [[null, "없음"], ["scarf", "머플러"], ["bowtie", "나비넥타이"], ["bandana", "반다나"]] },
  { key: "outfit", label: "옷", items: [[null, "없음"], ["apron-denim", "데님 앞치마"], ["apron-linen", "리넨 앞치마"], ["stripe", "줄무늬 티"], ["vest", "니트 조끼"]] },
  { key: "hold", label: "손에 든 것", items: [[null, "없음"], ["spoon", "커핑 스푼"], ["cup", "커핑 컵"], ["kettle", "드립 주전자"], ["bag", "원두 봉투"]] },
];

const pick = <K extends keyof Look>(key: K, v: unknown): Look[K] => {
  const o = LOOK_OPTIONS.find((x) => x.key === key);
  return (o?.items.some(([value]) => value === v) ? v : DEFAULT_LOOK[key]) as Look[K];
};

/** 저장값 → Look. 모르는 값은 기본값, 예전 이름은 옮긴다 */
export function toLook(raw: unknown): Look {
  const r = (raw ?? {}) as Record<string, unknown>;
  const oldBody: Record<string, Look["body"]> = { cream: "light", latte: "medium", mocha: "dark" };
  return {
    body: pick("body", oldBody[r.body as string] ?? r.body),
    hat: pick("hat", r.hat ?? (r.beret ? `beret-${r.beret}` : null)),
    hair: pick("hair", r.hair ?? (r.ribbon ? `ribbon-${r.ribbon}` : null)),
    glasses: pick("glasses", r.glasses ?? null),
    neck: pick("neck", r.neck ?? null),
    outfit: pick("outfit", r.outfit ?? (r.apron ? `apron-${r.apron}` : null)),
    hold: pick("hold", r.hold ?? null),
  };
}
