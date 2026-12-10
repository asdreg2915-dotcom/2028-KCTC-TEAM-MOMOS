import { score } from "./score.ts";
import type { Grade } from "./shelf/types.ts";
import type { Session } from "./types.ts";

/**
 * 레벨과 스푼 배치. 둘 다 끝낸(제출한) 세션만으로 계산하는 순수 함수라 기기마다 같은 답이 나온다.
 *
 * 레벨: 참여한 세션 수. 1레벨에서 시작해 100레벨이 끝, 400세션에서 만렙.
 *   처음엔 한 판마다 오르고 갈수록 한 레벨에 더 많은 판이 든다 (누적 = 400 × ((L-1)/99)^1.6, 적어도 한 판씩).
 *
 * 스푼: 채점을 다 끝낸 세션 5판마다 배치. 그 5판의 평균 정답률로 정한다 (8세트 한 문제 = 12.5%).
 *   브론즈  첫 배치부터 (아래 기준 미달)
 *   실버    평균 62.5% 이상 — 8세트로 치면 평균 5개
 *   골드    평균 75% 이상 — 평균 6개
 *   다이아  평균 87.5% 이상 + 5판 중 만점 1번 이상 — 평균 7개에 만점을 한 번은
 *   플래티넘 평균 95% 이상 + 만점 3판 연속 — 사실상 거의 다 만점
 */
export const MAX_LEVEL = 100;
export const MAX_SESSIONS = 400;

/** 레벨 L 에 닿는 누적 세션 수 (L = 1 이면 0, 100 이면 400) */
export const LEVEL_AT: number[] = (() => {
  const out = [0, 0];
  for (let l = 2; l <= MAX_LEVEL; l++) out[l] = Math.max(out[l - 1] + 1, Math.round(MAX_SESSIONS * ((l - 1) / (MAX_LEVEL - 1)) ** 1.6));
  return out;
})();

export interface Level {
  level: number;
  /** 참여한 세션 수 */
  count: number;
  /** 이번 레벨 안에서 진행 (0~1), 만렙이면 1 */
  progress: number;
  /** 다음 레벨까지 남은 판 (만렙이면 0) */
  left: number;
  /** 이번 레벨에서 다음 레벨까지 드는 판 수 */
  span: number;
}

export function levelOf(count: number): Level {
  let level = 1;
  while (level < MAX_LEVEL && count >= LEVEL_AT[level + 1]) level++;
  if (level === MAX_LEVEL) return { level, count, progress: 1, left: 0, span: 0 };
  const from = LEVEL_AT[level];
  const span = LEVEL_AT[level + 1] - from;
  return { level, count, progress: (count - from) / span, left: LEVEL_AT[level + 1] - count, span };
}

const done = (s: Session) => s.status === "submitted";
const at = (s: Session) => s.submittedAt ?? s.createdAt;

/** 끝낸 세션 수 (레벨용) */
export const finishedCount = (sessions: Session[], profileId: string) => sessions.filter((s) => s.profileId === profileId && done(s)).length;

export const PLACE_EVERY = 5;
export const THRESHOLDS = [0, 62.5, 75, 87.5, 95] as const;

export interface Placement {
  /** 몇 번째 배치인지 (1부터) */
  n: number;
  grade: Grade;
  /** 5판 평균 정답률 (소수 첫째 자리) */
  avg: number;
  perfects: number;
  /** 5판 안에서 가장 긴 만점 연속 */
  streak: number;
  /** 5판 각각의 정답률 */
  rates: number[];
}

export function gradeFor(rates: number[], perfect: boolean[]): Grade {
  const avg = rates.reduce((a, b) => a + b, 0) / rates.length;
  let run = 0;
  let streak = 0;
  for (const p of perfect) streak = Math.max(streak, (run = p ? run + 1 : 0));
  const perfects = perfect.filter(Boolean).length;
  if (avg >= THRESHOLDS[4] && streak >= 3) return 4;
  if (avg >= THRESHOLDS[3] && perfects >= 1) return 3;
  if (avg >= THRESHOLDS[2]) return 2;
  if (avg >= THRESHOLDS[1]) return 1;
  return 0;
}

export interface SpoonState {
  /** 채점을 다 끝낸 세션 수 */
  graded: number;
  placements: Placement[];
  /** 다음 배치까지 남은 판 */
  left: number;
}

/** 채점을 다 끝낸 세션을 끝낸 순서로 5판씩 묶어 배치 */
export function spoonOf(sessions: Session[], profileId: string): SpoonState {
  const list = sessions
    .filter((s) => s.profileId === profileId && done(s) && score(s).done)
    .sort((a, b) => at(a) - at(b));
  const placements: Placement[] = [];
  for (let i = PLACE_EVERY; i <= list.length; i += PLACE_EVERY) {
    const win = list.slice(i - PLACE_EVERY, i).map((s) => score(s));
    const rates = win.map((sc) => (sc.correct / sc.total) * 100);
    const perfect = win.map((sc) => sc.correct === sc.total);
    let run = 0;
    let streak = 0;
    for (const p of perfect) streak = Math.max(streak, (run = p ? run + 1 : 0));
    placements.push({
      n: i / PLACE_EVERY,
      grade: gradeFor(rates, perfect),
      avg: Math.round((rates.reduce((a, b) => a + b, 0) / rates.length) * 10) / 10,
      perfects: perfect.filter(Boolean).length,
      streak,
      rates: rates.map((r) => Math.round(r)),
    });
  }
  return { graded: list.length, placements, left: PLACE_EVERY - (list.length % PLACE_EVERY) };
}

/** 배치 결과를 한 줄로 */
export function why(p: Placement): string {
  const base = `최근 5판 평균 ${p.avg}% · 만점 ${p.perfects}번`;
  if (p.grade === 4) return `${base}, 만점 ${p.streak}판 연속`;
  if (p.grade === 3) return p.streak >= 3 ? `${base}. 평균 95%면 플래티넘` : `${base}. 평균 95%에 만점 3연속이면 플래티넘`;
  const next = THRESHOLDS[p.grade + 1];
  return p.grade === 2 ? `${base}. 평균 87.5%에 만점 한 번이면 다이아` : `${base}. 평균 ${next}%면 한 단계 위`;
}
