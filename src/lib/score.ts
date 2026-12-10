import type { Session } from "./types";

export interface Score {
  correct: number;
  graded: number;
  total: number;
  done: boolean;
}

export function score(session: Session): Score {
  let correct = 0;
  let graded = 0;
  for (const set of session.sets) {
    if (set.answer === null) continue;
    graded++;
    if (set.pick === set.answer) correct++;
  }
  return { correct, graded, total: session.sets.length, done: graded === session.sets.length };
}

/** 제출 뒤 고칠 수 있는 내용(채점 · 노트 · 원두 · 시간 · 이름 · 날짜)의 서명. 저장 버튼 켜기에 쓴다 */
export const sessionSig = (s: Session) => JSON.stringify([s.sets.map((x) => x.answer), s.note, s.beans, s.timeMs, s.title, s.date]);
