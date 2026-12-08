import { firstValidAnswers } from "./grade.ts";
import type { CupId, Facts, GoalProgress } from "./types.ts";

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
}

export const GOALS: Goal[] = [
  { id: "check-espresso", title: "첫 참석", rule: "연습에 처음 1회 참석", cup: "작은 체크 에스프레소 잔", about: "낮고 작은 데미타스 · 고리 손잡이 · 갈색 깅엄 체크 · 백자", needsAttendance: true },
  { id: "petal-mug", title: "꾸준히 다섯 번", rule: "누적 5회 참석", cup: "버터 옐로 꽃잎 머그", about: "꽃잎처럼 물결진 몸통 · 두툼한 D 손잡이 · 꽃잎 결 · 유약 도자기", needsAttendance: true },
  { id: "star-teacup", title: "열 문제 정답", rule: "서로 다른 문제 10개 정답", cup: "하늘색 별무늬 찻잔과 받침", about: "넓고 얕은 찻잔 · 말린 손잡이 · 흰 별무늬 · 받침 접시 세트", needsAttendance: false },
  { id: "cherry-cup", title: "한 달 개근에 가깝게", rule: "한 달 참석률 90% 이상 (참여 기회 최소 5회)", cup: "체리 레드 손잡이 컵", about: "곧은 원통 · 크고 빨간 고리 손잡이 · 체리 한 쌍 · 법랑", needsAttendance: true },
  { id: "mint-glass", title: "한 달 정답률 90%", rule: "한 달 정답률 90% 이상 (채점된 문제 최소 10개)", cup: "투명 민트 유리컵", about: "손잡이 없는 텀블러 · 두꺼운 바닥 · 세로 면 · 투명 유리", needsAttendance: false },
];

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

  const row = (id: CupId, needsAttendance: boolean, done: boolean, ratio: number, text: string): GoalProgress => {
    if (needsAttendance && !linked) return { id, done: false, ratio: 0, text: "참석 데이터 연결 전", needsAttendance };
    return { id, done, ratio: done ? 1 : clamp(ratio), text, needsAttendance };
  };

  return [
    row("check-espresso", true, attended >= 1, attended, `${Math.min(attended, 1)} / 1회`),
    row("petal-mug", true, attended >= 5, attended / 5, `${Math.min(attended, 5)} / 5회`),
    row("star-teacup", false, correctQuestions >= 10, correctQuestions / 10, `${Math.min(correctQuestions, 10)} / 10문제`),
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
      bestAcc ? `가장 좋은 달 ${Math.floor(bestAcc.rate)}% / 90%` : `한 달 채점 ${maxAnswers} / 10문제`,
    ),
  ];
}

/** 달성했고 아직 없는 컵만. 이미 가진 컵은 절대 다시 주지 않는다 */
export function newAwards(goals: GoalProgress[], owned: CupId[]): CupId[] {
  const have = new Set(owned);
  return goals.filter((g) => g.done && !have.has(g.id)).map((g) => g.id);
}
