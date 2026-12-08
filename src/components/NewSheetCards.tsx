"use client";

import type { SetCount } from "@/lib/types";
import { Notch, Track } from "./bits";
import { panel } from "./ui";

const CARDS: { n: SetCount; code: string; tag: string; text: string }[] = [
  { n: 8, code: "8SET TR-08", tag: "준결선 · 결선", text: "8세트 × 3잔 = 24잔, 8분. KCTC 준결선·결선과 월드 대회 규격." },
  { n: 6, code: "6SET TR-06", tag: "예선 · 본선", text: "6세트 × 3잔 = 18잔, 6분. KCTC 예선·본선 규격." },
];

/** Eeios 스펙 카드처럼 옆으로 넘기는 새 답안지 카드 */
export default function NewSheetCards({ onStart }: { onStart: (n: SetCount) => void }) {
  return (
    <div className="-mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 [scrollbar-width:none]">
      {CARDS.map((c) => (
        <button
          key={c.n}
          type="button"
          onClick={() => onStart(c.n)}
          className={`${panel} w-4/5 shrink-0 snap-start gap-4 bg-fog text-left active:opacity-90`}
        >
          <span className="flex h-24 items-center justify-center rounded-tile bg-fog-in">
            <span className="grid grid-flow-col grid-rows-3 gap-1" aria-hidden>
              {Array.from({ length: c.n * 3 }, (_, i) => (
                <i key={i} className="block size-4 rounded-full bg-cup p-0.5 shadow-paper">
                  <i className="block size-full rounded-full bg-coffee" />
                </i>
              ))}
            </span>
          </span>
          <Notch pad={20} />
          <span className="font-mono text-title">{c.code}</span>
          <span className="flex justify-between font-mono text-cap">
            <span>[ {c.tag} ]</span>
            <span>{c.n * 3} CUPS</span>
          </span>
          <Track value={c.n / 8} />
          <span className="font-mono text-cap">{c.text}</span>
          <span className="pt-2 font-mono text-cap">[+] 새 답안지 열기 · {c.n}분 타이머</span>
        </button>
      ))}
    </div>
  );
}
