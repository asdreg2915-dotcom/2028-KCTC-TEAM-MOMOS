"use client";

import { useEffect, useId, useRef, useState } from "react";
import { baseOf, parsePct, pctOf, restOf, sheetBeans, tidy, toSheet } from "@/lib/beanSheet";
import type { BeanRow, BeanSheet } from "@/lib/types";
import Icon from "./Icon";
import Segmented from "./Segmented";
import { card, field, secondaryBtn, textBtn } from "./ui";

const KINDS: { key: BeanSheet["kind"]; label: string }[] = [
  { key: "single", label: "싱글" },
  { key: "blend", label: "블렌드" },
];

interface Props {
  beans: string[];
  sheet?: BeanSheet;
  suggestions: string[];
  onChange: (sheet: BeanSheet) => void;
  /** 방 세션: 적으면 같이 푼 모두에게 들어간다 */
  shared?: boolean;
}

/**
 * 문제 원두 적기. 블렌드는 맨 위 베이스 원두 · % 를 적으면 아래 줄이 그대로 따라오고(줄마다 고칠 수 있음), 나머지 % 는 자동.
 * 치는 동안은 이 화면 값만 바꾸고 0.5초 멈추거나 칸을 벗어나면 저장한다. 안 치는 동안 다른 기기가 적으면 그 값으로 바뀐다.
 */
export default function BeanSheetEditor({ beans, sheet, suggestions, onChange, shared }: Props) {
  const listId = useId();
  const stored = JSON.stringify(toSheet(beans, sheet));
  const [seen, setSeen] = useState(stored);
  const [draft, setDraft] = useState<BeanSheet>(() => JSON.parse(stored));
  const [editing, setEditing] = useState(false);
  if (!editing && seen !== stored) {
    setSeen(stored);
    setDraft(JSON.parse(stored));
  }

  /** 아직 저장 안 한 것 (화면을 떠날 때도 저장) */
  const pending = useRef<BeanSheet | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const send = useRef(onChange);
  useEffect(() => {
    send.current = onChange;
  });
  const flush = () => {
    clearTimeout(timer.current);
    const next = pending.current;
    pending.current = null;
    if (next) send.current(tidy(next));
  };
  useEffect(() => flush, []);

  const edit = (next: BeanSheet, now = false) => {
    setDraft(next);
    pending.current = next;
    clearTimeout(timer.current);
    if (now) flush();
    else timer.current = setTimeout(flush, 500);
  };
  const editRow = (i: number, patch: Partial<BeanRow>) => edit({ ...draft, rows: draft.rows.map((r, k) => (k === i ? { ...r, ...patch } : r)) });
  const blend = draft.kind === "blend";

  return (
    <section
      className={card}
      aria-label="문제 원두"
      onFocus={(e) => e.target instanceof HTMLInputElement && setEditing(true)}
      onBlur={(e) => {
        if (e.relatedTarget instanceof HTMLInputElement && e.currentTarget.contains(e.relatedTarget)) return;
        setDraft(tidy);
        flush();
        setEditing(false);
      }}
    >
      <div className="flex items-baseline justify-between">
        <h2 className="label">문제 원두</h2>
        <span className="text-body text-sub">
          <b className="num text-lead text-text">{sheetBeans(draft).length}</b>종
        </span>
      </div>
      <Segmented label="원두 종류" items={KINDS} value={draft.kind} onChange={(kind) => edit({ ...draft, kind }, true)} />
      <datalist id={listId}>
        {suggestions.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      {blend && (
        <div className="flex flex-col gap-2 rounded-btn border-2 border-accent p-3">
          <h3 className="text-body font-bold">베이스 원두</h3>
          <div className="flex gap-2">
            <Name listId={listId} label="베이스 원두 이름" placeholder="예: 브라질 세하도" value={draft.base} onChange={(base) => edit({ ...draft, base })} />
            <Pct label="베이스 비율" value={draft.pct} onChange={(pct) => edit({ ...draft, pct })} />
          </div>
          <p className="text-cap text-sub">적으면 아래 줄에 자동으로 들어가요. 줄마다 고칠 수 있어요.</p>
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {draft.rows.map((r, i) => {
          const pot = String.fromCharCode(65 + (i % 26));
          const rest = restOf(draft, r);
          return (
            <li key={i} className={`flex items-start gap-2 ${blend ? "border-t border-line pt-3" : ""}`}>
              <span className="num mt-2 flex size-8 shrink-0 items-center justify-center rounded-cell bg-raised text-lead">{pot}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                {blend && (
                  <div className="flex gap-2">
                    <Name listId={listId} label={`${pot} 베이스 원두`} placeholder="베이스 원두" value={baseOf(draft, r)} onChange={(base) => editRow(i, { base })} />
                    <Pct label={`${pot} 베이스 비율`} value={pctOf(draft, r)} onChange={(pct) => editRow(i, { pct })} />
                  </div>
                )}
                <div className="flex gap-2">
                  <Name listId={listId} label={`${pot} 문제 원두`} placeholder={blend ? "문제 원두" : "예: 에티오피아 구지"} value={r.name} onChange={(name) => editRow(i, { name })} />
                  {blend && (
                    <output aria-label={`${pot} 문제 원두 비율`} className="flex min-h-12 w-18 shrink-0 items-center justify-end gap-1 pr-3">
                      <span className="num text-lead">{rest ?? "—"}</span>
                      <span className="text-body text-sub">%</span>
                    </output>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => edit({ ...draft, rows: draft.rows.length > 1 ? draft.rows.filter((_, k) => k !== i) : [{ name: "" }] }, true)}
                aria-label={`${pot} 줄 삭제`}
                className={`${textBtn} -mx-2 mt-0.5 shrink-0 text-sub`}
              >
                <Icon name="x" className="size-5" />
              </button>
            </li>
          );
        })}
      </ul>

      <button type="button" onClick={() => edit({ ...draft, rows: [...draft.rows, { name: "" }] }, true)} className={secondaryBtn}>
        <Icon name="plus" className="size-5" /> 원두 줄 추가
      </button>
      {shared && <p className="text-cap text-sub">한 사람만 적으면 돼요. 같은 방에서 푼 모두의 기록에 같이 들어가요.</p>}
    </section>
  );
}

function Name({ listId, label, placeholder, value, onChange }: { listId: string; label: string; placeholder: string; value: string; onChange: (v: string) => void }) {
  return <input list={listId} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label} className={`${field} w-full min-w-0 flex-1 [&::-webkit-calendar-picker-indicator]:hidden!`} />;
}

function Pct({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <span className="relative w-18 shrink-0">
      <input inputMode="numeric" value={value ?? ""} onChange={(e) => onChange(parsePct(e.target.value))} placeholder="0" aria-label={label} className={`${field} num w-full pr-7 text-right text-lead`} />
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-body text-sub" aria-hidden>
        %
      </span>
    </span>
  );
}
