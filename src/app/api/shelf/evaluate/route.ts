import { DEFAULT_SETTINGS, scheduled } from "@/lib/shelf/grade.ts";
import { GOALS, newAwards, progress, revocations } from "@/lib/shelf/goals.ts";
import type { CupId, EvaluateRequest, EvaluateResponse, Extra, Facts, Settings } from "@/lib/shelf/types.ts";

/**
 * 스푼 등급 · 목표 컵 판정. 화면은 결과만 받아 적는다 (스스로 등급을 정하지 않는다).
 * 시각은 서버 시계로만 정한다. 이미 가진 컵(owned)은 다시 주지 않는다.
 * 이 앱은 아직 서버 저장소가 없어 기록은 기기에 있다: 판정은 여기서, 보관은 기기에서.
 */
const CUPS: CupId[] = GOALS.map((g) => g.id);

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
    ...(f.extra ? { extra: validExtra(f.extra) } : {}),
  };
}

/** 엉뚱한 목표용 기록 요약: 모양이 맞는 것만, 숫자는 범위 안으로 */
function validExtra(x: Extra): Extra {
  const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo);
  const cups = (a: unknown) => (Array.isArray(a) ? a.slice(0, 12).map((v) => (v === 0 || v === 1 || v === 2 ? v : null)) : []);
  const sessions = (Array.isArray(x.sessions) ? x.sessions : []).slice(0, 5000).filter((s) => s && typeof s.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.date));
  return {
    sessions: sessions.map((s) => ({
      id: String(s.id).slice(0, 60),
      date: s.date,
      hour: typeof s.hour === "number" ? num(s.hour, 0, 23) : null,
      setCount: num(s.setCount, 0, 12),
      timeMs: typeof s.timeMs === "number" ? num(s.timeMs, 0, 3_600_000) : null,
      limitMs: num(s.limitMs, 0, 3_600_000),
      untimed: s.untimed === true,
      submittedAt: num(s.submittedAt, 0, 1e14),
      beans: (Array.isArray(s.beans) ? s.beans : []).filter((b): b is string => typeof b === "string").slice(0, 20).map((b) => b.slice(0, 40)),
      noteLen: num(s.noteLen, 0, 100_000),
      marks: { o: num(s.marks?.o, 0, 100), x: num(s.marks?.x, 0, 100), t: num(s.marks?.t, 0, 100) },
      picks: cups(s.picks),
      answers: cups(s.answers),
    })),
    look: x.look && typeof x.look === "object" ? { filled: num(x.look.filled, 0, 6), body: String(x.look.body).slice(0, 20) } : null,
    placed: num(x.placed, 0, 6),
    teamPlans: num(x.teamPlans, 0, 10_000),
    rsvpYes: num(x.rsvpYes, 0, 10_000),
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
  const res: EvaluateResponse = { grade, awarded: newAwards(goals, owned), revoked: revocations(goals, owned, facts), goals };
  return Response.json(res, { headers: { "Cache-Control": "no-store" } });
}
