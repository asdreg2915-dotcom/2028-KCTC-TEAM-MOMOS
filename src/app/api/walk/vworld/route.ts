/**
 * 브이월드(국토교통부) 2D 데이터 API 대리: 산책 지도 장소 범위의 건물(도로명주소 건물 LT_C_SPBD) 모양 · 지상 층수 · 이름.
 * 열쇠(VWORLD_KEY)는 서버 환경변수에만 두고 답에 넣지 않는다. 정해 둔 장소 범위만 받는다(아무 곳이나 대신 부르지 않게).
 * 브이월드는 해외 접속이 막힐 수 있어 이 경로만 서울 지역에서 돈다(vercel.json functions.regions).
 * 사용: GET /api/walk/vworld?place=yeongdo&page=1[&data=bldg] → { status, page, items: [{ n 이름, f 지상 층수, u 용도 코드, h 높이(m), g 고리들 }] }
 * data=bldg = GIS건물통합정보(LT_C_BLDGINFO: 용도 · 높이 · 층수), 없으면 도로명주소 건물(LT_C_SPBD: 이름 · 층수).
 */
import { connection } from "next/server";
import { WALK_AREAS, areaBox } from "@/lib/walk/areas";

type Feat = { properties?: Record<string, unknown>; geometry?: { type: string; coordinates: unknown } };
const r6 = (v: number) => Math.round(v * 1e6) / 1e6;

/** (Multi)Polygon → 바깥 고리들만, 소수 6자리 */
function rings(geom: Feat["geometry"]): number[][][] {
  if (!geom) return [];
  const polys = (geom.type === "MultiPolygon" ? geom.coordinates : geom.type === "Polygon" ? [geom.coordinates] : []) as number[][][][];
  return polys.map((p) => (p[0] ?? []).map(([x, y]) => [r6(x), r6(y)]));
}

export async function GET(req: Request) {
  await connection();
  const url = new URL(req.url);
  const area = WALK_AREAS.find((a) => a.id === url.searchParams.get("place"));
  const page = Math.max(1, Math.min(50, Number(url.searchParams.get("page")) || 1));
  const key = process.env.VWORLD_KEY?.trim();
  if (!area) return Response.json({ status: "BAD_PLACE" }, { status: 400 });
  if (!key) return Response.json({ status: "NO_KEY" }, { status: 503 });
  const [w, s, e, n] = areaBox(area);
  const q = new URLSearchParams({
    service: "data", version: "2.0", request: "GetFeature", data: url.searchParams.get("data") === "bldg" ? "LT_C_BLDGINFO" : "LT_C_SPBD",
    key, domain: url.origin, format: "json", size: "1000", page: String(page), geometry: "true", attribute: "true",
    crs: "EPSG:4326", geomFilter: `BOX(${w},${s},${e},${n})`,
  });
  try {
    const r = await fetch(`https://api.vworld.kr/req/data?${q}`, { headers: { Referer: `${url.origin}/walk` }, cache: "no-store", signal: AbortSignal.timeout(20000) });
    const text = (await r.text()).split(key).join("…");
    let body: { response?: { status?: string; error?: unknown; page?: { total?: string; current?: string }; result?: { featureCollection?: { features?: Feat[] } } } };
    try {
      body = JSON.parse(text);
    } catch {
      return Response.json({ status: "NOT_JSON", http: r.status, body: text.slice(0, 300) }, { status: 502 });
    }
    const res = body.response ?? {};
    const feats = res.result?.featureCollection?.features ?? [];
    const items = feats.map((f) => {
      const p = f.properties ?? {};
      const h = Number(p.height ?? 0) || 0;
      return { n: String(p.buld_nm ?? p.bld_nm ?? "").trim(), f: Number(p.gro_flo_co ?? p.grnd_flr ?? 0) || 0, u: String(p.usability ?? ""), ...(h > 0 ? { h } : {}), g: rings(f.geometry) };
    });
    const keys = feats[0]?.properties ? Object.keys(feats[0].properties) : [];
    return Response.json(
      { status: res.status ?? "?", error: res.error, http: r.status, page: res.page, keys, items },
      { headers: { "Cache-Control": "public, s-maxage=86400" } },
    );
  } catch (err) {
    return Response.json({ status: "FETCH_FAIL", body: String((err as Error).message).slice(0, 200) }, { status: 502 });
  }
}
