/**
 * 카카오 로드뷰 JavaScript 키를 실행 중에 알려 준다 (빌드 때 NEXT_PUBLIC_ 로 안 들어간 경우 대비).
 * JavaScript 키는 등록한 도메인에서만 동작하는 공개용 키라 내려줘도 된다. 이름이 조금 달라도 찾는다.
 * 값은 로그에 남기지 않는다.
 */
import { connection } from "next/server";

const NAMES = ["NEXT_PUBLIC_KAKAO_JS_KEY", "KAKAO_JS_KEY", "NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY", "KAKAO_JAVASCRIPT_KEY", "NEXT_PUBLIC_KAKAO_KEY", "KAKAO_KEY", "NEXT_PUBLIC_KAKAO_MAP_KEY", "KAKAO_MAP_KEY", "NEXT_PUBLIC_KAKAO_APP_KEY", "KAKAO_APP_KEY"];

export async function GET() {
  await connection(); // 빌드 때 굳히지 않고 요청마다 지금 환경변수를 읽음
  const key = NAMES.map((n) => process.env[n]?.trim()).find(Boolean) ?? "";
  return Response.json({ key }, { headers: { "Cache-Control": "no-store" } });
}

/**
 * 진단: 앱이 쓴 열쇠로 서버가 카카오 sdk.js 를 대신 불러 보고(우리 주소를 Referer 로), 카카오의 답을 돌려준다.
 * 휴대폰 브라우저는 거절 이유를 읽지 못하므로(CORS) 여기서 읽는다. 열쇠 값은 답에서 지운다.
 */
export async function POST(req: Request) {
  const { key = "" } = ((await req.json().catch(() => ({}))) ?? {}) as { key?: string };
  const origin = req.headers.get("origin") ?? new URL(req.url).origin;
  const shape = { len: key.length, head: key.slice(0, 4), hex: /^[0-9a-f]+$/i.test(key) };
  if (!key || key.length > 100) return Response.json({ ...shape, status: 0, body: "" });
  try {
    const r = await fetch(`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false`, {
      headers: { Referer: `${origin}/walk`, Origin: origin },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    const text = (await r.text()).split(key).join("…");
    return Response.json({ ...shape, origin, status: r.status, body: r.ok ? "" : text.slice(0, 200) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ ...shape, origin, status: -1, body: String((e as Error).message).slice(0, 120) });
  }
}
