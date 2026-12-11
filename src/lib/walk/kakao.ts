/**
 * 카카오맵 로드뷰 SDK 를 한 번만 불러온다. 열쇠 = NEXT_PUBLIC_KAKAO_JS_KEY (카카오 디벨로퍼스 'JavaScript 키').
 * 카카오 디벨로퍼스 앱에서 '카카오맵' 사용을 켜고, [앱] > [플랫폼 키] > JavaScript 키의 'JavaScript SDK 도메인'에 이 앱 주소를 넣어야 열린다.
 * 로드뷰 그림은 저장 · 공유 이미지에 쓰지 않고 화면에 띄우기만 한다(카카오 표시는 가리지 않음).
 */
export const KAKAO_KEY = process.env.NEXT_PUBLIC_KAKAO_JS_KEY ?? "";

export type KLatLng = { getLat(): number; getLng(): number };
export type KViewpoint = { pan: number; tilt: number; zoom: number };
export type KRoadview = {
  setPanoId(id: number, pos: KLatLng): void;
  getPanoId(): number;
  getPosition(): KLatLng;
  getViewpoint(): KViewpoint;
  setViewpoint(v: KViewpoint): void;
  relayout(): void;
};
type Place = { x: string; y: string };
export type Kakao = {
  maps: {
    load(cb: () => void): void;
    LatLng: new (lat: number, lng: number) => KLatLng;
    Roadview: new (el: HTMLElement) => KRoadview;
    RoadviewClient: new () => { getNearestPanoId(pos: KLatLng, radius: number, cb: (id: number | null) => void): void };
    event: { addListener(target: object, type: string, fn: () => void): void };
    services: {
      Status: { OK: string };
      Places: new () => { keywordSearch(q: string, cb: (r: Place[], s: string) => void): void };
      Geocoder: new () => { addressSearch(q: string, cb: (r: Place[], s: string) => void): void };
    };
  };
};

let loading: Promise<Kakao> | null = null;

/** 빌드 때 넣은 열쇠, 없으면 서버(/api/walk)가 실행 중에 읽은 열쇠 */
/** 환경변수에 붙여 넣다 따라 들어간 공백 · 따옴표를 뗀다 */
const clean = (k: string) => k.trim().replace(/^["']+|["']+$/g, "").trim();

async function appKey() {
  if (clean(KAKAO_KEY)) return clean(KAKAO_KEY);
  try {
    const r = await fetch("/api/walk", { cache: "no-store" });
    return clean(((await r.json()) as { key?: string }).key ?? "");
  } catch {
    return "";
  }
}

export async function loadKakao(): Promise<Kakao> {
  const w = window as unknown as { kakao?: Kakao };
  if (w.kakao?.maps?.Roadview) return w.kakao;
  const key = await appKey();
  if (!key) throw new Error("no-key");
  loading ??= new Promise<Kakao>((ok, fail) => {
    const s = document.createElement("script");
    s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false&libraries=services`;
    s.async = true;
    // 도메인이 등록 안 됐거나 카카오맵이 꺼져 있으면 sdk.js 가 401 로 실패하거나 kakao.maps 가 비어 있다
    const t = window.setTimeout(() => {
      loading = null;
      fail(new Error("timeout"));
    }, 12_000);
    s.onload = () =>
      w.kakao?.maps
        ? w.kakao.maps.load(() => {
            window.clearTimeout(t);
            ok(w.kakao as Kakao);
          })
        : (window.clearTimeout(t), (loading = null), fail(new Error("empty")));
    s.onerror = async () => {
      window.clearTimeout(t);
      loading = null;
      fail(new Error(`load${await why(s.src)}`));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** 카카오가 거절한 이유 문장(도메인 불일치 · 키 오류 등)을 읽어 본다. 못 읽으면 빈 글자. 열쇠는 지운다 */
async function why(src: string) {
  const key = new URL(src).searchParams.get("appkey") ?? "";
  try {
    // 서버가 우리 주소로 카카오에 대신 물어본 답 (브라우저는 거절 이유를 못 읽음)
    const r = await fetch("/api/walk", { method: "POST", body: JSON.stringify({ key }), cache: "no-store" });
    const d = (await r.json()) as { len: number; head: string; hex: boolean; origin?: string; status: number; body: string };
    const shape = `열쇠 ${d.head}… ${d.len}자${d.len === 32 && d.hex ? "" : " (JavaScript 키는 보통 32자 영문 · 숫자)"}`;
    return `:${shape} · 주소 ${d.origin ?? "?"} · 카카오 ${d.status}${d.body ? ` ${d.body}` : d.status === 200 ? " 정상(서버에서는 통과)" : ""}`;
  } catch {
    return "";
  }
}

/** 장소 찾기: 카카오 장소 검색(키워드) → 주소 검색 → 기본 좌표 순서 */
export async function findPlace(k: Kakao, p: { query?: string; address?: string; lat: number; lng: number }): Promise<KLatLng> {
  const sv = k.maps.services;
  const first = (run: (cb: (r: Place[], s: string) => void) => void) =>
    new Promise<Place | null>((ok) => {
      try {
        run((r, s) => ok(s === sv.Status.OK && r[0] ? r[0] : null));
      } catch {
        ok(null);
      }
    });
  const hit =
    (p.query ? await first((cb) => new sv.Places().keywordSearch(p.query as string, cb)) : null) ??
    (p.address ? await first((cb) => new sv.Geocoder().addressSearch(p.address as string, cb)) : null);
  return hit ? new k.maps.LatLng(Number(hit.y), Number(hit.x)) : new k.maps.LatLng(p.lat, p.lng);
}

/** pos 근처(반경 m) 가장 가까운 로드뷰 번호, 없으면 null */
export const nearestPano = (k: Kakao, pos: KLatLng, radius: number) =>
  new Promise<number | null>((ok) => new k.maps.RoadviewClient().getNearestPanoId(pos, radius, (id) => ok(id ?? null)));
