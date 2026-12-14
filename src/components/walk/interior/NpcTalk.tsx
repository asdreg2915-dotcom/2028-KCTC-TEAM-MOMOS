"use client";

import { useEffect, useRef, useState } from "react";
import Mascot from "@/components/shelf/Mascot";
import { CAFE_MENU, type CafeDrink } from "@/lib/walk/cafeMenu";
import { STAFF } from "./Staff";

/** 한 글자씩 써 내려가는 대사(누르면 바로 끝까지). 움직임 줄이기면 처음부터 다 보임 */
function useTyped(line: string) {
  const [st, setSt] = useState({ line, n: 0 });
  const n = st.line === line ? st.n : 0;
  useEffect(() => {
    const all = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setSt((p) => {
      const k = p.line === line ? p.n : 0;
      return k >= line.length && p.line === line ? p : { line, n: all ? line.length : k + 1 };
    }), 34);
    return () => clearInterval(id);
  }, [line]);
  return [line.slice(0, n), n >= line.length, () => setSt({ line, n: line.length })] as const;
}

/**
 * NPC 대화창(2D 온라인 게임들의 공통 관례 — 화면 아래 대화 상자 · 위로 솟은 NPC 반신 그림 · 이름 탭 ·
 * 한 글자씩 나오는 대사 · 끝나면 깜빡이는 ▼ · ▶ 고르기 줄). 특정 게임의 그림은 따르지 않음.
 * 바리스타: 인사 → 스마트오더 메뉴(영도 로스터리&커피바에 실제로 있는 음료만) 고르기 → '금방 만들어 드릴게요' → 닫힘
 */
export default function NpcTalk({ again, onPick, onClose }: { again: boolean; onPick: (d: CafeDrink) => void; onClose: () => void }) {
  const [picked, setPicked] = useState<CafeDrink | null>(null);
  const line = picked ? `${picked.name} 말이죠? 금방 만들어 드릴게요!` : again ? "또 오셨네요! 한 잔 더 드릴까요?" : "어서 오세요! 오늘은 뭘로 드릴까요?";
  const [shown, done, skip] = useTyped(line);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (!picked || !done) return;
    const id = setTimeout(() => close.current(), 1400);
    return () => clearTimeout(id);
  }, [picked, done]);
  const pick = (d: CafeDrink) => {
    setPicked(d);
    onPick(d);
  };
  return (
    <div className="talk-in absolute inset-x-3 bottom-3 flex max-h-full flex-col pt-12" role="dialog" aria-label="바리스타와 대화" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div className="relative flex min-h-0 flex-col gap-3 rounded-card border-2 border-text bg-surface p-4 pt-6">
        <span className="absolute -top-4 left-4 rounded-full bg-text px-4 py-1 text-cap font-bold text-surface">바리스타</span>
        <span className="pointer-events-none absolute -top-16 right-3 size-24" aria-hidden>
          <Mascot look={STAFF} className="size-24" />
        </span>
        <button type="button" className="min-h-11 pr-20 text-left text-body font-semibold" aria-live="polite" onClick={skip}>
          {shown}
          {done && !picked && <span className="talk-next ml-1 text-cap text-sub" aria-hidden>▼</span>}
        </button>
        {done && !picked && (
          <ul className="fx-rise flex min-h-0 flex-col overflow-y-auto border-t border-line pt-2">
            {CAFE_MENU.map((d) => (
              <li key={d.id}>
                <button type="button" className="talk-choice group flex min-h-11 w-full items-center gap-2 rounded-btn px-2 text-left" onClick={() => pick(d)}>
                  <span className="talk-cursor text-cap text-alt" aria-hidden>▶</span>
                  <span className="size-3 shrink-0 rounded-full border border-text/40" style={{ background: d.color }} aria-hidden />
                  <span className="text-body font-bold whitespace-nowrap">{d.name}</span>
                  {d.note && <span className="min-w-0 truncate text-cap text-sub">{d.note}</span>}
                </button>
              </li>
            ))}
            <li>
              <button type="button" className="talk-choice group flex min-h-11 w-full items-center gap-2 rounded-btn px-2 text-left text-body text-sub" onClick={onClose}>
                <span className="talk-cursor text-cap text-alt" aria-hidden>▶</span>
                다음에 올게요
              </button>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}
