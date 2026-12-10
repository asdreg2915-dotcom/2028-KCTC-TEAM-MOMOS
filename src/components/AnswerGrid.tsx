"use client";

import type { CupIndex, Mark, SetRecord } from "@/lib/types";

export type GridMode = "answer" | "grade" | "view";

interface Props {
  sets: SetRecord[];
  mode: GridMode;
  onTap?: (setIndex: number, cup: CupIndex) => void;
}

const CUPS: CupIndex[] = [0, 1, 2];

/**
 * 답안지 = 테이블 배열 그대로. 한 열이 한 세트(3잔), 6세트·8세트.
 * 카드 폭을 열 수로 나눠 8열이 늘 한 화면에 들어간다 (좌우 스크롤 없음, 양쪽 여백 같음).
 * 칸은 정사각형이고 가장 크게 56px. 테이블 전체를 한눈에 보는 것이 우선이라 좁은 폰에서는 44px보다 작아질 수 있다.
 */
export default function AnswerGrid({ sets, mode, onTap }: Props) {
  return (
    <div className="mx-auto grid w-full gap-1" style={{ gridTemplateColumns: `repeat(${sets.length}, minmax(0, 1fr))`, maxWidth: `${sets.length * 60}px` }}>
      {sets.map((set, i) => (
        <Column key={i} index={i} set={set} mode={mode} onTap={onTap} />
      ))}
    </div>
  );
}

function Column({ index, set, mode, onTap }: { index: number; set: SetRecord; mode: GridMode; onTap?: Props["onTap"] }) {
  const graded = mode !== "answer" && set.answer !== null;
  const correct = graded && set.pick === set.answer;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="num text-lead text-sub">{index + 1}</div>
      {CUPS.map((cup) => (
        <Cell
          key={cup}
          mark={set.marks[cup]}
          state={state(set, cup, mode)}
          disabled={mode === "view"}
          onClick={() => onTap?.(index, cup)}
          label={`${index + 1}세트 ${cup + 1}번 컵`}
        />
      ))}
      {mode !== "answer" && (
        <div className={`h-6 text-body font-bold ${correct ? "text-ok" : "text-bad"}`} role={graded ? "img" : undefined} aria-label={graded ? `${index + 1}세트 ${correct ? "정답" : "오답"}` : undefined}>
          {graded ? (correct ? "✓" : "✕") : ""}
        </div>
      )}
    </div>
  );
}

/** 채점 뒤 칸 상태: 맞힘 / 틀린 O / 정답 위치 */
type State = "none" | "right" | "wrong" | "answer";

function state(set: SetRecord, cup: CupIndex, mode: GridMode): State {
  if (mode === "answer" || set.answer === null) return "none";
  const isPick = set.pick === cup;
  const isAnswer = set.answer === cup;
  if (isPick && isAnswer) return "right";
  if (isAnswer) return "answer";
  if (isPick) return "wrong";
  return "none";
}

const STATE: Record<State, string> = {
  none: "bg-raised",
  right: "bg-raised ring-2 ring-ok ring-inset",
  wrong: "bg-raised ring-2 ring-bad ring-inset",
  answer: "bg-raised outline-2 outline-dashed -outline-offset-4 outline-ok",
};

const MARK_NAME: Record<NonNullable<Mark>, string> = { o: "O", x: "X", tri: "세모" };
const STATE_NAME: Record<State, string> = { none: "", right: " 맞힘", wrong: " 틀린 답", answer: " 정답 위치" };

function Cell({ mark, state, disabled, onClick, label }: { mark: Mark; state: State; disabled: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-label={`${label}${mark ? ` ${MARK_NAME[mark]}` : ""}${STATE_NAME[state]}`}
      disabled={disabled}
      onClick={onClick}
      className={`flex aspect-square w-full items-center justify-center rounded-cell active:scale-95 disabled:active:scale-100 ${STATE[state]}`}
    >
      <MarkIcon mark={mark} />
    </button>
  );
}

/** O(확신) = accent, △(애매, 그래도 내 답) = warn, X = 예전 기록에만 */
function MarkIcon({ mark }: { mark: Mark }) {
  if (!mark) return null;
  const color = mark === "o" ? "text-accent" : mark === "x" ? "text-sub" : "text-warn";
  return (
    <svg viewBox="0 0 24 24" className={`size-3/5 ${color}`} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {mark === "o" && <circle cx="12" cy="12" r="8" />}
      {mark === "x" && <path d="M6 6l12 12M18 6 6 18" />}
      {mark === "tri" && <path d="M12 4.5 20 19H4z" />}
    </svg>
  );
}
