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
