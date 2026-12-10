"use client";

import { useEffect, useRef, useState } from "react";
import { cardBase, field } from "./ui";

/** 복기 노트: 글자마다 저장하지 않고 잠깐 멈추면(0.5초) · 칸을 벗어나면 저장한다 */
export default function NoteField({ value, onSave, onEdit }: { value: string; onSave: (note: string) => void; onEdit?: () => void }) {
  const [text, setText] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef({ text, onSave });

  useEffect(() => {
    latest.current = { text, onSave };
  });

  // 화면을 떠날 때 남은 글을 저장
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
        latest.current.onSave(latest.current.text);
      }
    },
    [],
  );

  const flush = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    onSave(text);
  };

  return (
    <section className={`${cardBase} gap-2`}>
      <h2 className="label">
        <label htmlFor="note">복기 노트</label>
      </h2>
      <textarea
        id="note"
        value={text}
        onChange={(e) => {
          const next = e.target.value;
          setText(next);
          onEdit?.();
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            timer.current = null;
            onSave(next);
          }, 500);
        }}
        onBlur={flush}
        rows={6}
        placeholder="헷갈린 세트, 놓친 향미, 다음에 시도할 것"
        className={`${field} resize-none py-3`}
      />
      <span className="text-cap text-sub">입력하는 대로 자동 저장돼요.</span>
    </section>
  );
}
