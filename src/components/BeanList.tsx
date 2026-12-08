"use client";

import { useId } from "react";
import type { SetRecord } from "@/lib/types";
import { field } from "./ui";

interface Props {
  sets: SetRecord[];
  suggestions?: string[];
  /** 없으면 읽기 전용 */
  onChange?: (index: number, patch: Partial<SetRecord>) => void;
}

/** 세트별 문제 원두: 다른 컵(1잔) / 같은 컵(2잔) */
export default function BeanList({ sets, suggestions = [], onChange }: Props) {
  const listId = useId();
  const input = `${field} flex-1 px-2.5 py-2`;

  return (
    <div className="grid grid-cols-1 gap-2 landscape:grid-cols-2">
      {onChange && (
        <datalist id={listId}>
          {suggestions.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
      )}
      {sets.map((set, i) => {
        const mark =
          set.answer === null ? null : set.pick === set.answer ? "O" : "X";
        return (
          <div key={i} className="flex items-center gap-2">
            <div className="w-10 shrink-0 text-center">
              <div className="text-xs tabular-nums text-muted">{i + 1}세트</div>
              <div
                className={`text-sm font-bold ${
                  mark === "O" ? "text-ok" : mark === "X" ? "text-bad" : "text-line"
                }`}
              >
                {mark ?? "－"}
              </div>
            </div>
            {onChange ? (
              <>
                <input
                  list={listId}
                  value={set.oddBean}
                  onChange={(e) => onChange(i, { oddBean: e.target.value })}
                  placeholder="다른 컵"
                  aria-label={`${i + 1}세트 다른 컵 원두`}
                  className={input}
                />
                <input
                  list={listId}
                  value={set.baseBean}
                  onChange={(e) => onChange(i, { baseBean: e.target.value })}
                  placeholder="같은 컵 2잔"
                  aria-label={`${i + 1}세트 같은 컵 원두`}
                  className={input}
                />
              </>
            ) : (
              <div className="flex min-w-0 flex-1 gap-2 text-sm">
                <span className="flex-1 truncate">
                  <span className="text-muted">다른 </span>
                  {set.oddBean || "－"}
                </span>
                <span className="flex-1 truncate">
                  <span className="text-muted">같은 </span>
                  {set.baseBean || "－"}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
