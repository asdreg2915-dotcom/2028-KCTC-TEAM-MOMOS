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
 * 테이블에 깔린 모양 그대로의 종이 답안지.
 * 한 열 = 한 세트(컵 3잔). 칸은 폰 한 화면에 8세트가 다 들어가는 크기로,
 * 더 좁은 화면에서는 좌우로 밀어 세트를 넘긴다.
 */
export default function CupGrid({ sets, mode, onTap }: Props) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] snap-x scroll-px-4">
      <div className="mx-auto flex w-max gap-1 rounded-xl border border-line bg-surface p-1.5">
        {sets.map((set, i) => (
          <Column key={i} index={i} set={set} mode={mode} onTap={onTap} />
        ))}
      </div>
    </div>
  );
}

function Column({
  index,
  set,
  mode,
  onTap,
}: {
  index: number;
  set: SetRecord;
  mode: GridMode;
  onTap?: Props["onTap"];
}) {
  const graded = mode !== "answer" && set.answer !== null;
  const correct = graded && set.pick === set.answer;

  return (
    <div className="flex snap-start flex-col items-center gap-1">
      <div className="text-xs font-bold tabular-nums text-muted">{index + 1}</div>
      {CUPS.map((cup) => (
        <Cell
          key={cup}
          mark={set.marks[cup]}
          tone={tone(set, cup, mode)}
          disabled={mode === "view"}
          onClick={() => onTap?.(index, cup)}
          label={`${index + 1}세트 ${cup + 1}번 컵`}
        />
      ))}
      {mode !== "answer" && (
        <div
          className={`h-4 text-xs font-bold leading-4 ${correct ? "text-ok" : "text-bad"}`}
          aria-label={graded ? (correct ? "정답" : "오답") : undefined}
        >
          {graded ? (correct ? "O" : "X") : ""}
        </div>
      )}
    </div>
  );
}

/** 칸 바탕: 채점 전엔 종이색, 채점 뒤엔 맞힘/틀림/정답 위치 */
type Tone = "paper" | "right" | "wrong" | "answer";

function tone(set: SetRecord, cup: CupIndex, mode: GridMode): Tone {
  if (mode === "answer" || set.answer === null) return "paper";
  const isPick = set.pick === cup;
  const isAnswer = set.answer === cup;
  if (isPick && isAnswer) return "right";
  if (isAnswer) return "answer";
  if (isPick) return "wrong";
  return "paper";
}

const TONE: Record<Tone, string> = {
  paper: "border-line bg-cell text-roast",
  right: "border-ok bg-ok text-white dark:text-bg",
  wrong: "border-bad bg-bad text-white dark:text-bg",
  answer: "border-ok border-dashed bg-ok-soft text-ok",
};

function Cell({
  mark,
  tone,
  disabled,
  onClick,
  label,
}: {
  mark: Mark;
  tone: Tone;
  disabled: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={`${label}${mark ? ` ${MARK_NAME[mark]}` : ""}`}
      disabled={disabled}
      onClick={onClick}
      className={`flex aspect-square w-[clamp(34px,min(10.2vw,14vh),56px)] items-center justify-center rounded-md border-[1.5px] active:scale-95 disabled:active:scale-100 ${TONE[tone]}`}
    >
      <PenMark mark={mark} />
    </button>
  );
}

const MARK_NAME: Record<NonNullable<Mark>, string> = { o: "O", x: "X", tri: "세모" };

/** 펜으로 그은 듯한 O / X / △ */
function PenMark({ mark }: { mark: Mark }) {
  if (!mark) return null;
  return (
    <svg viewBox="0 0 24 24" className="size-[62%]" fill="none" stroke="currentColor"
      strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {mark === "o" && <circle cx="12" cy="12" r="8.5" />}
      {mark === "x" && <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />}
      {mark === "tri" && <path d="M12 4l8.5 15h-17z" />}
    </svg>
  );
}
