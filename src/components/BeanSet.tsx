"use client";

import { useId, useState } from "react";
import Icon from "./Icon";
import { card, field, textBtn } from "./ui";

interface Props {
  beans: string[];
  suggestions?: string[];
  /** 없으면 읽기 전용 */
  onChange?: (beans: string[]) => void;
  /** 방 세션: 적으면 같이 푼 모두에게 들어간다 */
  shared?: boolean;
}

/** 문제 원두: 세션 전체 목록 (8세트 통틀어 N종) = POT A, B, C … */
export default function BeanSet({ beans, suggestions = [], onChange, shared }: Props) {
  const listId = useId();
  const [draft, setDraft] = useState("");

  const add = () => {
    const name = draft.trim();
    if (!name || !onChange) return;
    if (!beans.includes(name)) onChange([...beans, name]);
    setDraft("");
  };

  return (
    <section className={card}>
      <div className="flex items-baseline justify-between">
        <h2 className="label">문제 원두</h2>
        <span className="text-body text-sub">
          <b className="num text-lead text-text">{beans.length}</b>종
        </span>
      </div>

      {beans.length > 0 ? (
        <ul className="flex flex-col">
          {beans.map((b, i) => (
            <li key={b} className="flex min-h-12 items-center gap-3 border-t border-line first:border-0">
              <span className="num flex size-8 items-center justify-center rounded-cell bg-raised text-lead">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="flex-1 text-body font-semibold">{b}</span>
              {onChange && (
                <button type="button" onClick={() => onChange(beans.filter((x) => x !== b))} aria-label={`${b} 삭제`} className={`${textBtn} -mr-3 text-sub`}>
                  <Icon name="x" className="size-5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        !onChange && <p className="text-body text-sub">적힌 원두가 없어요.</p>
      )}
      {onChange && shared && <p className="text-cap text-sub">한 사람만 적으면 돼요. 같은 방에서 푼 모두의 기록에 같이 들어가요.</p>}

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
          <button type="submit" disabled={!draft.trim()} aria-label="원두 추가" className="flex size-12 items-center justify-center rounded-btn bg-accent text-on-accent disabled:opacity-30">
            <Icon name="plus" />
          </button>
        </form>
      )}
    </section>
  );
}
