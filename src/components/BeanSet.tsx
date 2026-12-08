"use client";

import { useId, useState } from "react";
import { field } from "./ui";

interface Props {
  beans: string[];
  suggestions?: string[];
  /** 없으면 읽기 전용 */
  onChange?: (beans: string[]) => void;
}

/** 세션 전체 문제 원두 목록: "문제 원두 4종" */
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
    <section className="flex flex-col gap-2">
      <h2 className="font-hand text-[26px] font-bold leading-none">
        문제 원두{" "}
        <span className="text-roast tabular-nums">{beans.length}</span>
        <span className="text-roast">종</span>
      </h2>

      {beans.length > 0 ? (
        <ol className="flex flex-col divide-y-2 divide-dashed divide-ink/25">
          {beans.map((b, i) => (
            <li key={b} className="flex items-center gap-3 py-2">
              <span className="w-6 font-hand text-xl font-bold text-roast">{i + 1}.</span>
              <span className="flex-1 font-medium">{b}</span>
              {onChange && (
                <button
                  type="button"
                  onClick={() => onChange(beans.filter((x) => x !== b))}
                  aria-label={`${b} 삭제`}
                  className="px-2 py-1 text-sm text-muted"
                >
                  삭제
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
            className={`${field} flex-1`}
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="sketch-c marker-shadow border-2 border-ink bg-roast px-4 font-hand text-xl font-bold text-white disabled:opacity-40 dark:text-bg"
          >
            추가
          </button>
        </form>
      )}
    </section>
  );
}
