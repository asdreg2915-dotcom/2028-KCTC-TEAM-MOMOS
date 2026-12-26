"use client";

import { useEffect } from "react";
import { duoLine, readMs } from "@/lib/walk/babble";
import type { Talk } from "@/lib/walk/live";
import { useTyping } from "./Bubble";

/**
 * 둘이 알아서 떠드는 대화 상자(줌인된 장면 아래). 내가 고르는 것은 없고 저절로 넘어감, 누르면 조금 빨리 넘김.
 * 줄 번호(talk.n)는 부모가 들고 다른 기기에도 보내므로 모두 같은 줄을 봄
 */
export default function TalkBox({ talk, me, other, onNext, onEnd }: { talk: Talk; me: string; other: string; onNext: () => void; onEnd: () => void }) {
  const line = duoLine(talk.script, talk.n, me, other);
  const text = line?.t ?? "";
  const { shown, done } = useTyping(text);
  useEffect(() => {
    const id = setTimeout(text ? onNext : onEnd, text ? readMs(text) : 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 줄이 바뀔 때만 다시 잼
  }, [text, talk.n]);
  if (!line) return null;
  const mine = line.by === "a";
  return (
    <div className="talk-in absolute inset-x-3 bottom-3" role="dialog" aria-label={`${other}와 수다`} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div className="relative rounded-mark border-2 border-text bg-surface p-4 pt-6">
        <span className={`absolute -top-4 rounded-mark border-2 border-text px-3 py-0.5 text-cap font-bold ${mine ? "left-4 bg-text text-surface" : "right-4 bg-surface text-text"}`}>{mine ? me : other}</span>
        <button type="button" className="min-h-14 w-full text-left text-lead font-bold" aria-live="polite" onClick={() => done && onNext()}>
          {shown}
        </button>
        <button type="button" className="absolute -top-14 left-1/2 h-11 -translate-x-1/2 rounded-full bg-surface/90 px-4 text-cap font-bold whitespace-nowrap text-sub" onClick={onEnd}>
          그만 떠들기
        </button>
      </div>
    </div>
  );
}
