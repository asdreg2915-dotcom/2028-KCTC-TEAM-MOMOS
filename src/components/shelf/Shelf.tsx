"use client";

import Link from "next/link";
import { useState } from "react";
import { GOALS } from "@/lib/shelf/goals.ts";
import { moveCup, placeCup, removeCup, type ShelfState } from "@/lib/shelf/store";
import type { CupId } from "@/lib/shelf/types.ts";
import { secondaryBtn } from "../ui";
import Cup from "./Cup";
import Sheet from "./Sheet";

/**
 * 선반: 얇은 금속 프레임 + 밝은 판 3단 × 3칸, 아이보리 벽, 부드러운 그림자. 정면에서 본 모습.
 * 탭만으로 다 된다: 빈 칸 → 소장 컵 고르기 / 진열된 컵 → 옮기기 · 바꾸기 · 내리기.
 * 옮기기는 컵을 고른 뒤 다른 칸을 누른다 (찬 칸이면 서로 바꾼다). 내린 컵은 컬렉션에 남는다.
 */
const NAME = Object.fromEntries(GOALS.map((g) => [g.id, g.cup])) as Record<CupId, string>;
const where = (i: number) => `${["위", "가운데", "아래"][Math.floor(i / 3)]} 단 ${(i % 3) + 1}번 칸`;

type Open = { kind: "pick"; slot: number } | { kind: "cup"; slot: number } | null;

export default function Shelf({ scope, state, fresh = [] }: { scope: string; state: ShelfState; fresh?: CupId[] }) {
  const [open, setOpen] = useState<Open>(null);
  const [moving, setMoving] = useState<number | null>(null);
  const [say, setSay] = useState("");

  const tap = (i: number) => {
    if (moving !== null) {
      if (i !== moving) {
        moveCup(scope, moving, i);
        setSay(`${where(i)}으로 옮겼어요`);
      }
      return setMoving(null);
    }
    setOpen(state.slots[i] ? { kind: "cup", slot: i } : { kind: "pick", slot: i });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative rounded-card bg-ivory px-4 pb-4 pt-3">
        {/* 금속 프레임: 양옆 기둥 + 위 가로대 */}
        <i className="absolute bottom-3 left-2 top-3 w-0.5 rounded-full bg-metal" aria-hidden />
        <i className="absolute bottom-3 right-2 top-3 w-0.5 rounded-full bg-metal" aria-hidden />
        <i className="absolute left-2 right-2 top-3 h-0.5 rounded-full bg-metal-hi" aria-hidden />
        {[0, 1, 2].map((tier) => (
          <div key={tier} className="relative pt-3">
            <ul className="grid grid-cols-3 gap-2 px-1">
              {[0, 1, 2].map((col) => {
                const i = tier * 3 + col;
                const cup = state.slots[i];
                const target = moving !== null && moving !== i;
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => tap(i)}
                      aria-label={`${where(i)}, ${cup ? NAME[cup] : "비어 있음"}${moving === i ? ", 옮기는 중" : target ? ", 여기로 옮기기" : ""}`}
                      className={`flex h-28 w-full items-end justify-center rounded-btn ${moving === i ? "ring-2 ring-accent" : target ? "ring-2 ring-line" : ""}`}
                    >
                      {cup ? (
                        <Cup key={cup} id={cup} className={`soft-drop size-24 ${fresh.includes(cup) ? "cup-pop" : ""} ${moving === i ? "-translate-y-2" : ""}`} />
                      ) : (
                        <span className="mb-2 flex size-16 items-center justify-center rounded-full border-2 border-dashed border-ivory-deep text-title text-metal">+</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
            {/* 판: 밝은 면 + 앞 모서리 + 아래 금속 받침 */}
            <div className="board-drop relative -mx-2 h-3 rounded-mark border-b-2 border-ivory-deep bg-board" aria-hidden />
            <i className="-mx-2 block h-0.5 bg-metal" aria-hidden />
          </div>
        ))}
      </div>

      <p className="text-cap text-sub" aria-live="polite">
        {moving !== null ? `${where(moving)} 컵을 옮길 칸을 누르세요. 같은 칸을 누르면 취소.` : say || "빈 칸을 눌러 컵을 놓고, 놓인 컵을 눌러 옮기거나 내려요."}
      </p>

      {open?.kind === "pick" && (
        <Sheet title={`${where(open.slot)}에 놓을 컵`} onClose={() => setOpen(null)}>
          {state.owned.length === 0 ? (
            <div className="flex flex-col gap-3">
              <p className="text-body text-sub">아직 받은 컵이 없어요. 목표를 달성하면 컵이 컬렉션에 들어와요.</p>
              <Link href={`/shelf/goals${scope.startsWith("demo:") ? `?demo=${scope.slice(5)}` : ""}`} className={secondaryBtn}>
                목표 보기
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-3 gap-2">
              {state.owned.map(({ id }) => {
                const at = state.slots.indexOf(id);
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => {
                        placeCup(scope, open.slot, id);
                        setSay(`${NAME[id]}을(를) ${where(open.slot)}에 놓았어요`);
                        setOpen(null);
                      }}
                      className="flex w-full flex-col items-center gap-1 rounded-btn bg-ivory p-2 active:opacity-80"
                    >
                      <Cup id={id} className="size-16" />
                      <span className="text-cap font-semibold">{NAME[id]}</span>
                      {at >= 0 && <span className="text-cap text-sub">{at === open.slot ? "지금 이 칸" : `${where(at)}에서 옮김`}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Sheet>
      )}

      {open?.kind === "cup" && state.slots[open.slot] && (
        <Sheet title={NAME[state.slots[open.slot] as CupId]} onClose={() => setOpen(null)}>
          <div className="flex justify-center rounded-btn bg-ivory py-2">
            <Cup id={state.slots[open.slot] as CupId} className="soft-drop size-28" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className={secondaryBtn} onClick={() => (setMoving(open.slot), setOpen(null))}>
              옮기기
            </button>
            <button type="button" className={secondaryBtn} onClick={() => setOpen({ kind: "pick", slot: open.slot })}>
              바꾸기
            </button>
            <button
              type="button"
              className={secondaryBtn}
              onClick={() => {
                removeCup(scope, open.slot);
                setSay("선반에서 내렸어요. 컬렉션에는 그대로 있어요.");
                setOpen(null);
              }}
            >
              내리기
            </button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
