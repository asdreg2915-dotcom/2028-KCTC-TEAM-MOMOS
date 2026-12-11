/**
 * 구글 지도(거리뷰) 스크립트를 한 번만 불러온다. 열쇠는 NEXT_PUBLIC_GOOGLE_MAPS_KEY (브라우저용, Vercel 환경변수).
 * 구글 콘솔에서 'Maps JavaScript API'를 켜고, 열쇠는 이 앱 주소(HTTP 리퍼러)로만 쓰이게 제한해 둔다.
 * 거리뷰 그림은 저장 · 캡처해 다시 쓰지 않고 화면에 그대로 띄우기만 한다(구글 약관, 로고 · 저작권 표시는 가리지 않음).
 */
export const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? "";

type LatLng = { lat: number; lng: number };
export type SvLink = { heading: number; pano: string };
export type SvPano = {
  setPano(id: string): void;
  getPano(): string;
  getLinks(): SvLink[] | null;
  getPov(): { heading: number; pitch: number };
  setPov(p: { heading: number; pitch: number }): void;
  addListener(ev: string, fn: () => void): { remove(): void };
};
export type Gm = {
  maps: {
    StreetViewPanorama: new (el: HTMLElement, o: object) => SvPano;
    StreetViewService: new () => {
      getPanorama(r: object): Promise<{ data: { location: { pano: string; latLng: { lat(): number; lng(): number } }; links?: SvLink[] } }>;
    };
    StreetViewSource: { DEFAULT: string; OUTDOOR: string };
    StreetViewPreference: { NEAREST: string; BEST: string };
    Geocoder: new () => { geocode(r: object): Promise<{ results: { geometry: { location: { lat(): number; lng(): number } } }[] }> };
  };
};

let loading: Promise<Gm> | null = null;

export function loadMaps(): Promise<Gm> {
  const w = window as unknown as { google?: Gm; __momosMaps?: () => void };
  if (w.google?.maps?.StreetViewPanorama) return Promise.resolve(w.google);
  if (!MAPS_KEY) return Promise.reject(new Error("no-key"));
  loading ??= new Promise<Gm>((ok, fail) => {
    w.__momosMaps = () => (w.google ? ok(w.google) : fail(new Error("load")));
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(MAPS_KEY)}&v=weekly&language=ko&region=KR&callback=__momosMaps`;
    s.async = true;
    s.onerror = () => {
      loading = null;
      fail(new Error("load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** 주소 → 좌표 (지오코딩을 켜지 않은 열쇠면 실패 → 기본 좌표) */
export async function locate(g: Gm, address: string | undefined, fallback: LatLng): Promise<LatLng> {
  if (!address) return fallback;
  try {
    const r = await new g.maps.Geocoder().geocode({ address, region: "KR" });
    const loc = r.results[0]?.geometry.location;
    return loc ? { lat: loc.lat(), lng: loc.lng() } : fallback;
  } catch {
    return fallback;
  }
}
