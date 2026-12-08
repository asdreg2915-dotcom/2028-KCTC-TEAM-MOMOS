"use client";

import type { SetCount } from "@/lib/types";
import { Notch, Track } from "./bits";

const CARDS: { n: SetCount; code: string; tag: string; text: string }[] = [
  { n: 8, code: "8SET TR-08", tag: "대회 규격", text: "8세트 × 3잔 = 24잔. 세트마다 다른 컵 하나. 본 대회와 같은 길이로 집중력까지 연습." },
  { n: 6, code: "6SET TR-06", tag: "짧은 연습", text: "6세트 × 3잔 = 18잔. 인원이 많거나 시간이 짧을 때. 감각을 빠르게 점검." },
];

/** Eeios 스펙 카드처럼 옆으로 넘기는 새 답안지 카드 */
export default function NewSheetCards({ onStart }: { onStart: (n: SetCount) => void }) {
  return (
    <div className="-mx-2.5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-2.5 [scrollbar-width:none]">
      {CARDS.map((c) => (
        <button
          key={c.n}
          type="button"
          onClick={() => onStart(c.n)}
          className="panel flex w-[82%] shrink-0 snap-start flex-col gap-4 bg-fog px-5 pb-5 pt-5 text-left active:opacity-90"
        >
          <span className="flex h-24 items-center justify-center rounded-2xl bg-fog-in">
            <span className="grid grid-flow-col grid-rows-3 gap-1.5" aria-hidden>
              {Array.from({ length: c.n * 3 }, (_, i) => (
                <i key={i} className="block size-4 rounded-full bg-cup p-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
                  <i className="block size-full rounded-full bg-coffee" />
                </i>
              ))}
            </span>
          </span>
          <Notch pad={20} />
          <span className="font-mono text-[28px] leading-none tracking-tight">{c.code}</span>
          <span className="flex justify-between font-mono text-[13px]">
            <span>[ {c.tag} ]</span>
            <span>{c.n * 3} CUPS</span>
          </span>
          <Track value={c.n / 8} />
          <span className="font-mono text-[13px] leading-relaxed">{c.text}</span>
          <span className="pt-2 font-mono text-[13px]">[+] 새 답안지 열기</span>
        </button>
      ))}
    </div>
  );
}
