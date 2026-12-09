import { timingSafeEqual } from "node:crypto";

/** 팀 코드 확인 (서버 전용). 환경변수 SYNC_TEAM_CODE 와 같아야 한다 */
export function teamCodeOk(given: string | null) {
  const want = process.env.SYNC_TEAM_CODE ?? "";
  if (!want || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}
