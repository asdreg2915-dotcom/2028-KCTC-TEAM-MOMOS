"use client";

import { useId, useState } from "react";
import { circled, field, inkBtn, panel, textBtn } from "./ui";

interface Props {
  beans: string[];
  suggestions?: string[];
  /** 없으면 읽기 전용 */
  onChange?: (beans: string[]) => void;
}

/** Rams 카탈로그 스펙 목록: 제목 — 원문자 번호, 굵은 이름, 가는 괘선 */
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
    <section className={`${panel} gap-4 bg-paper`}>
      <header>
        <h2 className="text-title font-bold">Problem Beans</h2>
        <div className="my-2 h-px w-6 bg-ink" />
        <p className="text-body">문제 원두 {beans.length}종</p>
      </header>

      {beans.length > 0 ? (
        <ol className="flex flex-col gap-3">
          {beans.map((b, i) => (
            <li key={b} className="flex items-start gap-3">
              <span className="text-body leading-6">{circled(i + 1)}</span>
              <div className="flex-1 border-b border-line pb-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-body font-bold leading-6">{b}</span>
                  {onChange && (
                    <button
                      type="button"
                      onClick={() => onChange(beans.filter((x) => x !== b))}
                      aria-label={`${b} 삭제`}
                      className={`${textBtn} -my-2 -mr-3 text-muted`}
                    >
                      [×]
                    </button>
                  )}
                </div>
                <div className="font-mono text-cap text-muted">POT {String.fromCharCode(65 + i)}</div>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        !onChange && <p className="text-body text-muted">적힌 원두가 없어요.</p>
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
            className={`${field} flex-1 bg-fog-in`}
          />
          <button type="submit" disabled={!draft.trim()} className={inkBtn}>
            [+]
          </button>
        </form>
      )}
    </section>
  );
}
