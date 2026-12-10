import { firstValidAnswers, lastBoundary } from "./grade.ts";
import { MORE_GOALS, moreStats, type Category, type CupArt } from "./goalsMore.ts";
import type { Answer, CupId, Facts, GoalProgress } from "./types.ts";

/**
 * 목표 달성 컵: 스푼과 따로, 목표마다 한 번만 준다. 등급이 내려가도 회수하지 않는다.
 * 전체 기간을 본다. 참석은 끝난 일정 · 취소/면제 제외, 정답은 문제마다 처음 낸 유효 답만.
 */

export interface Goal {
  id: CupId;
  title: string;
  /** 달성 조건 문장 */
  rule: string;
  cup: string;
  /** 컵 설명 (실루엣 · 손잡이 · 무늬 · 재질) */
  about: string;
  needsAttendance: boolean;
  cat: Category;
  /** 11번째부터: CupMaker 로 그리는 조합. 1~10번째는 손으로 그린 그림(Cup.tsx · CupsMore.tsx) */
  art?: CupArt;
}

/** 처음 10개: 참석 5 · 채점 5 (쉬운 것부터) */
const BASE: Omit<Goal, "cat">[] = [
  { id: "check-espresso", title: "첫 참석", rule: "팀 일정에 처음으로 참석하기", cup: "작은 체크 에스프레소 잔", about: "낮고 작은 데미타스 · 고리 손잡이 · 갈색 깅엄 체크 · 백자", needsAttendance: true },
  { id: "petal-mug", title: "꾸준히 다섯 번", rule: "팀 일정에 모두 5번 참석하기", cup: "버터 옐로 꽃잎 머그", about: "꽃잎처럼 물결진 몸통 · 두툼한 D 손잡이 · 꽃잎 결 · 유약 도자기", needsAttendance: true },
  { id: "star-teacup", title: "열 문제 정답", rule: "세트를 모두 10개 맞히기", cup: "하늘색 별무늬 찻잔과 받침", about: "넓고 얕은 찻잔 · 말린 손잡이 · 흰 별무늬 · 받침 접시 세트", needsAttendance: false },
  { id: "brass-cup", title: "첫 만점", rule: "6세트나 8세트 답안지 하나를 전부 맞히기", cup: "황동 홀더 튤립 잔", about: "튤립 모양 작은 유리잔 · 황동 홀더의 고리 손잡이 · 구멍 무늬 · 금속과 유리", needsAttendance: false },
  { id: "stripe-bowl", title: "열 번째 테이블", rule: "팀 일정에 모두 10번 참석하기", cup: "줄무늬 라떼 볼", about: "손잡이 없는 넓은 볼 · 가로 줄무늬 · 하트 라떼아트 · 무광 도기", needsAttendance: true },
  { id: "rattan-glass", title: "4주 연속", rule: "4주 내내 매주 한 번 이상 참석하기", cup: "라탄 손잡이 아이스 잔", about: "길쭉한 원통 유리 · 라탄 감은 손잡이 · 얼음과 커피 층 · 유리와 등나무", needsAttendance: true },
  { id: "indigo-yunomi", title: "서른 문제 정답", rule: "세트를 모두 30개 맞히기", cup: "남색 붓무늬 유노미", about: "손잡이 없는 높은 원통 · 굽 · 남색 붓 자국과 흘러내린 유약 · 석기", needsAttendance: false },
  { id: "cherry-cup", title: "한 달 개근에 가깝게", rule: "한 달 동안 팀 일정 10번 중 9번 이상 참석하기 (일정 5번 이상)", cup: "체리 레드 손잡이 컵", about: "곧은 원통 · 크고 빨간 고리 손잡이 · 체리 한 쌍 · 법랑", needsAttendance: true },
  { id: "mint-glass", title: "한 달 정답률 90%", rule: "한 달 동안 채점한 세트의 90% 이상 맞히기 (세트 10개 이상)", cup: "투명 민트 유리컵", about: "손잡이 없는 텀블러 · 두꺼운 바닥 · 세로 면 · 투명 유리", needsAttendance: false },
  { id: "black-bowl", title: "백 문제 정답", rule: "세트를 모두 100개 맞히기", cup: "흑유 커핑 볼", about: "낮고 넓은 커핑 볼 · 은색 테 · 굽 · 검은 유약에 맺힌 갈색 빛", needsAttendance: false },
];

/** 전체 50개 = 처음 10개 + 훈련 · 실력 · 시간 · 습관 · 엉뚱 40개 (goalsMore.ts) */
export const GOALS: Goal[] = [
  ...BASE.map((b) => ({ ...b, cat: (b.needsAttendance ? "참석" : "실력") as Category })),
  ...MORE_GOALS.map(({ id, cat, title, rule, cup, about, art }) => ({ id, cat, title, rule, cup, about, art, needsAttendance: false })),
];
export const CATEGORIES: Category[] = ["참석", "훈련", "실력", "시간", "습관", "엉뚱"];

/** 한국 시간 기준 'YYYY-MM' */
const month = (t: number) => new Date(t + 9 * 3_600_000).toISOString().slice(0, 7);

function byMonth<T>(items: T[], at: (x: T) => number) {
  const m = new Map<string, T[]>();
  for (const x of items) {
    const k = month(at(x));
    m.set(k, [...(m.get(k) ?? []), x]);
  }
  return [...m.values()];
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const WEEK = 7 * 86_400_000;

/** 참석한 주(월요일 시작, 한국 시간)가 끊기지 않고 이어진 가장 긴 길이 */
export function bestWeekStreak(attendedAt: number[]): number {
  const weeks = [...new Set(attendedAt.map(lastBoundary))].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  weeks.forEach((w, i) => {
    run = i > 0 && w - weeks[i - 1] === WEEK ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

/** 답안지별 [맞힌 수, 세트 수]. 세트가 다 채점됐을 때만 만점이 될 수 있다 */
function sessionScores(answers: Answer[]) {
  const m = new Map<string, { size: number; graded: number; correct: number }>();
  for (const a of answers) {
    if (!a.session || !a.sessionSize) continue;
    const x = m.get(a.session) ?? { size: a.sessionSize, graded: 0, correct: 0 };
    x.graded += 1;
    if (a.correct) x.correct += 1;
    m.set(a.session, x);
  }
  return [...m.values()].filter((x) => x.size >= 6);
}

export function progress(facts: Facts, now: number): GoalProgress[] {
  const linked = facts.attendanceLinked;
  const opps = facts.opportunities.filter((o) => o.status === "scheduled" && o.endsAt <= now);
  const attended = opps.filter((o) => o.attended).length;
  const answers = firstValidAnswers(facts.answers).filter((a) => a.answeredAt <= now);
  const correctQuestions = answers.filter((a) => a.correct).length;

  // 한 달 기록 중 가장 좋은 달 (최소 표본을 채운 달 중)
  const months = byMonth(opps, (o) => o.endsAt).map((list) => ({ n: list.length, rate: (list.filter((o) => o.attended).length / list.length) * 100 }));
  const bestAtt = months.filter((x) => x.n >= 5).sort((a, b) => b.rate - a.rate)[0];
  const maxOpps = Math.max(0, ...months.map((x) => x.n));
  const accMonths = byMonth(answers, (a) => a.answeredAt).map((list) => ({ n: list.length, rate: (list.filter((a) => a.correct).length / list.length) * 100 }));
  const bestAcc = accMonths.filter((x) => x.n >= 10).sort((a, b) => b.rate - a.rate)[0];
  const maxAnswers = Math.max(0, ...accMonths.map((x) => x.n));
  const streak = bestWeekStreak(opps.filter((o) => o.attended).map((o) => o.endsAt));
  const sessions = sessionScores(answers);
  const perfect = sessions.some((x) => x.graded === x.size && x.correct === x.size);
  const bestSession = sessions.sort((a, b) => b.correct / b.size - a.correct / a.size)[0];

  const row = (id: CupId, needsAttendance: boolean, done: boolean, ratio: number, text: string): GoalProgress => {
    if (needsAttendance && !linked) return { id, done: false, ratio: 0, text: "참석 데이터 연결 전", needsAttendance };
    return { id, done, ratio: done ? 1 : clamp(ratio), text, needsAttendance };
  };

  return [
    row("check-espresso", true, attended >= 1, attended, `${Math.min(attended, 1)} / 1회`),
    row("petal-mug", true, attended >= 5, attended / 5, `${Math.min(attended, 5)} / 5회`),
    row("star-teacup", false, correctQuestions >= 10, correctQuestions / 10, `${Math.min(correctQuestions, 10)} / 10세트`),
    row(
      "brass-cup",
      false,
      perfect,
      bestSession ? bestSession.correct / bestSession.size : 0,
      bestSession ? `가장 좋은 답안지 ${bestSession.correct} / ${bestSession.size}세트` : "채점한 답안지 없음",
    ),
    row("stripe-bowl", true, attended >= 10, attended / 10, `${Math.min(attended, 10)} / 10회`),
    row("rattan-glass", true, streak >= 4, streak / 4, `${Math.min(streak, 4)} / 4주 연속`),
    row("indigo-yunomi", false, correctQuestions >= 30, correctQuestions / 30, `${Math.min(correctQuestions, 30)} / 30세트`),
    row(
      "cherry-cup",
      true,
      !!bestAtt && bestAtt.rate >= 90,
      bestAtt ? bestAtt.rate / 90 : maxOpps / 5 / 2,
      bestAtt ? `가장 좋은 달 ${Math.floor(bestAtt.rate)}% / 90%` : `한 달 참여 기회 ${maxOpps} / 5회`,
    ),
    row(
      "mint-glass",
      false,
      !!bestAcc && bestAcc.rate >= 90,
      bestAcc ? bestAcc.rate / 90 : maxAnswers / 10 / 2,
      bestAcc ? `가장 좋은 달 ${Math.floor(bestAcc.rate)}% / 90%` : `한 달 채점 ${maxAnswers} / 10세트`,
    ),
    row("black-bowl", false, correctQuestions >= 100, correctQuestions / 100, `${Math.min(correctQuestions, 100)} / 100세트`),
    ...moreProgress(facts),
  ];
}

/** 11~50번째 목표 진행도 (기록 요약이 없으면 0부터) */
function moreProgress(facts: Facts): GoalProgress[] {
  const st = moreStats(facts.extra);
  return MORE_GOALS.map((m) => {
    const [have, need, unit] = m.check(st);
    const done = have >= need;
    const text = need === 1 && !unit ? (done ? "달성" : "아직") : `${Math.max(0, Math.min(have, need))} / ${need}${unit}`;
    return { id: m.id, done, ratio: done ? 1 : clamp(have / need), text, needsAttendance: false };
  });
}

/** 달성했고 아직 없는 컵만. 이미 가진 컵은 절대 다시 주지 않는다 */
/** 꾸미기 · 선반 배치로 받는 컵은 기록 삭제와 상관없어 회수하지 않는다 */
const KEEP = new Set<string>(["full-dress", "dark-roast", "shelf-full"]);

/** 기록을 지워서 조건이 다시 안 맞게 된 컵 (실제 기록 판정일 때만, 참석 연결 전 목표는 제외) */
export function revocations(goals: GoalProgress[], owned: CupId[], facts: Facts): CupId[] {
  if (facts.source !== "records") return [];
  const have = new Set(owned);
  return goals.filter((g) => have.has(g.id) && !g.done && !g.needsAttendance && !KEEP.has(g.id)).map((g) => g.id);
}

export function newAwards(goals: GoalProgress[], owned: CupId[]): CupId[] {
  const have = new Set(owned);
  return goals.filter((g) => g.done && !have.has(g.id)).map((g) => g.id);
}
