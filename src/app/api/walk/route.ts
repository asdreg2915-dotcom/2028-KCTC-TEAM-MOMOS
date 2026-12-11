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
