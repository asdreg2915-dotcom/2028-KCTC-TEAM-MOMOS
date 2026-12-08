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
 * 답안지 = 검은 커핑 테이블 위에 깔린 커핑볼을 위에서 본 모습.
 * 한 열이 한 세트(3잔). 폰 한 화면에 8세트가 다 들어가고, 더 좁으면 좌우로 민다.
 */
export default function CupGrid({ sets, mode, onTap }: Props) {
  return (
    <div className="panel bg-table px-3 pb-3 pt-4 text-frame-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <div className="-mx-3 overflow-x-auto px-3 [scrollbar-width:none] snap-x scroll-px-3">
        <div className="mx-auto flex w-max gap-1">
          {sets.map((set, i) => (
            <Column key={i} index={i} set={set} mode={mode} onTap={onTap} />
          ))}
        </div>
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
    <div className="flex snap-start flex-col items-center gap-1.5">
      <div className="text-[15px] leading-none text-frame-muted">{circled(index + 1)}</div>
      {CUPS.map((cup) => (
        <Cup
          key={cup}
          mark={set.marks[cup]}
          ring={ring(set, cup, mode)}
          disabled={mode === "view"}
          onClick={() => onTap?.(index, cup)}
          label={`${index + 1}세트 ${cup + 1}번 컵`}
        />
      ))}
      {mode !== "answer" && (
        <div
          className={`h-4 font-mono text-xs leading-4 ${correct ? "text-ok" : "text-bad"}`}
          aria-label={graded ? (correct ? "정답" : "오답") : undefined}
        >
          {graded ? (correct ? "O" : "X") : ""}
        </div>
      )}
    </div>
  );
}

/** 채점 뒤 잔 테두리: 맞힘 / 틀린 O / 정답 위치 */
type Ring = "none" | "right" | "wrong" | "answer";

function ring(set: SetRecord, cup: CupIndex, mode: GridMode): Ring {
  if (mode === "answer" || set.answer === null) return "none";
  const isPick = set.pick === cup;
  const isAnswer = set.answer === cup;
  if (isPick && isAnswer) return "right";
  if (isAnswer) return "answer";
  if (isPick) return "wrong";
  return "none";
}

const RING: Record<Ring, string> = {
  none: "",
  right: "ring-[3px] ring-ok",
  wrong: "ring-[3px] ring-bad",
  answer: "outline-2 outline-dashed outline-offset-2 outline-ok",
};

function Cup({
  mark,
  ring,
  disabled,
  onClick,
  label,
}: {
  mark: Mark;
  ring: Ring;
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
      className={`aspect-square w-[clamp(32px,min(9.6vw,13vh),58px)] rounded-full bg-cup p-[13%] shadow-[0_3px_6px_rgba(0,0,0,0.55)] active:scale-95 disabled:active:scale-100 ${RING[ring]}`}
    >
      <span className="flex size-full items-center justify-center rounded-full bg-coffee text-cup shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]">
        <PenMark mark={mark} />
      </span>
    </button>
  );
}

const MARK_NAME: Record<NonNullable<Mark>, string> = { o: "O", x: "X", tri: "세모" };

/** 크레마 위에 그은 듯한 O / X / △ */
function PenMark({ mark }: { mark: Mark }) {
  if (!mark) return null;
  return (
    <svg viewBox="0 0 24 24" className="size-[78%]" fill="none" stroke="currentColor"
      strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {mark === "o" && (
        <path d="M12.6 3.7c4.6-.1 8 3.6 7.8 8.3-.2 4.6-3.9 8.2-8.5 8.1-4.6-.1-8-3.8-7.8-8.4.2-3.5 2.5-6.4 5.8-7.4" />
      )}
      {mark === "x" && <path d="M5.2 5.6c4.3 3.9 8.9 8.6 13.4 13.1M18.6 5c-4.4 4.4-8.8 9.2-13.2 14" />}
      {mark === "tri" && <path d="M12.3 3.8c-2.8 5-5.6 10.1-8.5 15.2 5.5.4 11 .1 16.4-.2-2.6-5-5.3-10-8.1-15.3" />}
    </svg>
  );
}
