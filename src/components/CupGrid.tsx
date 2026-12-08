"use client";

import type { CupIndex, Mark, SetRecord } from "@/lib/types";
import { circled } from "./ui";

export type GridMode = "answer" | "grade" | "view";

interface Props {
  sets: SetRecord[];
  mode: GridMode;
  onTap?: (setIndex: number, cup: CupIndex) => void;
}

const CUPS: CupIndex[] = [0, 1, 2];

/**
 * 테이블에 깔린 모양 그대로의 답안지. 한 열 = 한 세트(컵 3잔).
 * 칸은 폰 한 화면에 8세트가 다 들어가는 크기, 더 좁으면 좌우로 민다.
 */
export default function CupGrid({ sets, mode, onTap }: Props) {
  return (
    <div className="-mx-3 overflow-x-auto px-3 [scrollbar-width:none] snap-x scroll-px-3">
      <div className="mx-auto flex w-max gap-1">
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
      <div className="pb-0.5 text-base leading-none text-muted">{circled(index + 1)}</div>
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
          className={`h-5 font-mono text-sm font-medium leading-5 ${correct ? "text-ok" : "text-bad"}`}
          aria-label={graded ? (correct ? "정답" : "오답") : undefined}
        >
          {graded ? (correct ? "O" : "X") : ""}
        </div>
      )}
    </div>
  );
}

/** 칸 바탕: 채점 전엔 타일색, 채점 뒤엔 맞힘/틀림/정답 위치 */
type Tone = "tile" | "right" | "wrong" | "answer";

function tone(set: SetRecord, cup: CupIndex, mode: GridMode): Tone {
  if (mode === "answer" || set.answer === null) return "tile";
  const isPick = set.pick === cup;
  const isAnswer = set.answer === cup;
  if (isPick && isAnswer) return "right";
  if (isAnswer) return "answer";
  if (isPick) return "wrong";
  return "tile";
}

const TONE: Record<Tone, string> = {
  tile: "bg-tile text-ink",
  right: "bg-ok text-white dark:text-bg",
  wrong: "bg-bad text-white dark:text-bg",
  answer: "bg-ok-soft text-ok outline-2 outline-dashed -outline-offset-2 outline-ok",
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
      className={`flex aspect-square w-[clamp(34px,min(9.4vw,14vh),56px)] items-center justify-center rounded-[10px] active:scale-95 disabled:active:scale-100 ${TONE[tone]}`}
    >
      <PenMark mark={mark} />
    </button>
  );
}

const MARK_NAME: Record<NonNullable<Mark>, string> = { o: "O", x: "X", tri: "세모" };

/** 펜으로 그은 O / X / △ */
function PenMark({ mark }: { mark: Mark }) {
  if (!mark) return null;
  return (
    <svg viewBox="0 0 24 24" className="size-[60%]" fill="none" stroke="currentColor"
      strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {mark === "o" && (
        <path d="M12.6 3.7c4.6-.1 8 3.6 7.8 8.3-.2 4.6-3.9 8.2-8.5 8.1-4.6-.1-8-3.8-7.8-8.4.2-3.5 2.5-6.4 5.8-7.4" />
      )}
      {mark === "x" && <path d="M5.2 5.6c4.3 3.9 8.9 8.6 13.4 13.1M18.6 5c-4.4 4.4-8.8 9.2-13.2 14" />}
      {mark === "tri" && <path d="M12.3 3.8c-2.8 5-5.6 10.1-8.5 15.2 5.5.4 11 .1 16.4-.2-2.6-5-5.3-10-8.1-15.3" />}
    </svg>
  );
}
