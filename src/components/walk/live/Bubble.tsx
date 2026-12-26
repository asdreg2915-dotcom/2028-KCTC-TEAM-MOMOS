"use client";

import { useEffect, useState } from "react";

/** 한 글자씩(35ms) 나오는 대사. 움직임 줄이기면 한 번에 */
export function useTyping(line: string) {
  const [st, setSt] = useState({ line, n: 0 });
  useEffect(() => {
    const all = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setSt((p) => {
      const k = p.line === line ? p.n : 0;
      return p.line === line && k >= line.length ? p : { line, n: all ? line.length : k + 1 };
    }), 35);
    return () => clearInterval(id);
  }, [line]);
  const n = st.line === line ? st.n : 0;
  return { shown: line.slice(0, n), done: n >= line.length };
}

/** 머리 위 말풍선(각진 네모 + 뾰족 꼬리, 화면에서 늘 같은 크기). 자리는 이름표 바로 위 */
export function Bubble({ text }: { text: string }) {
  const { shown } = useTyping(text);
  return (
    <span className="bubble-in absolute bottom-7 left-0 flex w-max max-w-52 -translate-x-1/2 flex-col items-center" role="status">
      <span className="rounded-mark border-2 border-text bg-surface px-3 py-2 text-cap font-bold text-text">
        {/* 다 나온 크기로 자리를 잡아 두어 글자가 늘 때 흔들리지 않게 */}
        <span className="relative block">
          <span className="invisible">{text}</span>
          <span className="absolute inset-0">{shown}</span>
        </span>
      </span>
      <svg width={18} height={10} viewBox="0 0 18 10" className="-mt-0.5" aria-hidden>
        <path d="M1 0L8 9L15 0Z" fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />
        <path d="M2 0H15" stroke="var(--surface)" strokeWidth={3} />
      </svg>
    </span>
  );
}
