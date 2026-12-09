import { timingSafeEqual } from "node:crypto";

/**
 * 팀 저장 · 알림 요청 허락 (서버 전용).
 * 기본은 '열어 둠': 앱을 연 기기는 코드 없이 바로 같은 서버에 저장한다 (같은 주소에서 온 요청만).
 * SYNC_LOCK=1 이면 잠금: 팀 코드(SYNC_TEAM_CODE)를 넣은 기기만.
 */
export const syncLocked = () => process.env.SYNC_LOCK === "1" && !!process.env.SYNC_TEAM_CODE;

export function teamCodeOk(given: string | null) {
  const want = process.env.SYNC_TEAM_CODE ?? "";
  if (!want || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** 다른 사이트에서 보낸 요청은 막고, 잠금이면 팀 코드를 확인한다. 문제가 없으면 null */
export function denied(request: Request): Response | null {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && new URL(origin).host !== host)
    return Response.json({ error: "다른 사이트에서 온 요청이에요" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  if (syncLocked() && !teamCodeOk(request.headers.get("x-team-code")))
    return Response.json({ error: "팀 코드가 필요해요", needCode: true }, { status: 401, headers: { "Cache-Control": "no-store" } });
  return null;
}
