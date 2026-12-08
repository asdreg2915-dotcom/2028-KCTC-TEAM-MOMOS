import { DEFAULT_SETTINGS, scheduled } from "@/lib/shelf/grade.ts";
import { newAwards, progress } from "@/lib/shelf/goals.ts";
import type { CupId, EvaluateRequest, EvaluateResponse, Facts, Settings } from "@/lib/shelf/types.ts";

/**
 * 스푼 등급 · 목표 컵 판정. 화면은 결과만 받아 적는다 (스스로 등급을 정하지 않는다).
 * 시각은 서버 시계로만 정한다. 이미 가진 컵(owned)은 다시 주지 않는다.
 * 이 앱은 아직 서버 저장소가 없어 기록은 기기에 있다: 판정은 여기서, 보관은 기기에서.
 */
const CUPS: CupId[] = ["check-espresso", "petal-mug", "star-teacup", "cherry-cup", "mint-glass"];

function validSettings(s: Settings | undefined): Settings {
  if (!s || !Array.isArray(s.thresholds) || s.thresholds.length !== 4) return DEFAULT_SETTINGS;
  const n = (x: unknown, lo: number, hi: number, d: number) => (typeof x === "number" && x >= lo && x <= hi ? x : d);
  return {
    periodDays: n(s.periodDays, 7, 365, DEFAULT_SETTINGS.periodDays),
    minOpportunities: n(s.minOpportunities, 1, 100, DEFAULT_SETTINGS.minOpportunities),
    minAnswers: n(s.minAnswers, 1, 1000, DEFAULT_SETTINGS.minAnswers),
    thresholds: s.thresholds.map((t, i) => ({
      attendance: n(t?.attendance, 0, 100, DEFAULT_SETTINGS.thresholds[i].attendance),
      accuracy: n(t?.accuracy, 0, 100, DEFAULT_SETTINGS.thresholds[i].accuracy),
    })) as Settings["thresholds"],
  };
}

function validFacts(f: Facts | undefined): Facts | null {
  if (!f || !Array.isArray(f.opportunities) || !Array.isArray(f.answers)) return null;
  return {
    source: f.source === "demo" ? "demo" : "records",
    attendanceLinked: f.attendanceLinked === true,
    opportunities: f.opportunities.filter((o) => typeof o?.endsAt === "number" && typeof o.id === "string"),
    answers: f.answers.filter((a) => typeof a?.questionId === "string" && typeof a.answeredAt === "number"),
  };
}

export async function POST(request: Request) {
  let body: Partial<EvaluateRequest>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "잘못된 요청" }, { status: 400 });
  }
  const facts = validFacts(body.facts);
  if (!facts) return Response.json({ error: "기록 형식이 올바르지 않아요" }, { status: 400 });
  const settings = validSettings(body.settings);
  const owned = (Array.isArray(body.owned) ? body.owned : []).filter((c): c is CupId => CUPS.includes(c as CupId));
  const now = Date.now();

  const grade = scheduled(facts, settings, body.prev ?? null, now);
  const goals = progress(facts, now);
  const res: EvaluateResponse = { grade, awarded: newAwards(goals, owned), goals };
  return Response.json(res, { headers: { "Cache-Control": "no-store" } });
}
