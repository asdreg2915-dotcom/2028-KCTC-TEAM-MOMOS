"use client";

import { useId, useState } from "react";
import { card, circled, field } from "./ui";

interface Props {
  beans: string[];
  suggestions?: string[];
  /** 없으면 읽기 전용 */
  onChange?: (beans: string[]) => void;
}

/** 세션 전체 문제 원두: 카탈로그 스펙 목록처럼 ① ② … */
export default function BeanSet({ beans, suggestions = [], onChange }: Props) {
  const listId = useId();
  const [draft, setDraft] = useState("");

  const add = () => {
    const name = draft.trim();
    if (!name || !onChange) return;
    if (!beans.includes(name)) onChange([...beans, name]);
    setDraft("");
  };

  return (
    <section className={`${card} flex flex-col gap-3 p-4`}>
      <div className="flex items-baseline justify-between">
        <span className="label">[ 문제 원두 ]</span>
        <span className="text-3xl font-bold leading-none tracking-tight tabular-nums">
          {beans.length}
          <span className="text-base font-medium">종</span>
        </span>
      </div>

      {beans.length > 0 ? (
        <ol className="flex flex-col">
          {beans.map((b, i) => (
            <li key={b} className="flex items-center gap-3 border-b border-line py-2.5">
              <span className="text-muted">{circled(i + 1)}</span>
              <span className="flex-1 font-medium">{b}</span>
              {onChange && (
                <button
                  type="button"
                  onClick={() => onChange(beans.filter((x) => x !== b))}
                  aria-label={`${b} 삭제`}
                  className="font-mono text-xs text-muted"
                >
                  [×]
                </button>
              )}
            </li>
          ))}
        </ol>
      ) : (
        !onChange && <p className="text-sm text-muted">적힌 원두가 없어요.</p>
      )}

      {onChange && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <datalist id={listId}>
            {suggestions
              .filter((n) => !beans.includes(n))
              .map((n) => (
                <option key={n} value={n} />
              ))}
          </datalist>
          <input
            id="bean-name"
            list={listId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="원두 이름 (예: 에티오피아 구지)"
            aria-label="문제 원두 이름"
            className={`${field} flex-1 bg-tile`}
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="rounded-xl bg-ink px-4 font-mono text-sm text-bg disabled:opacity-30"
          >
            [+]
          </button>
        </form>
      )}
    </section>
  );
}
