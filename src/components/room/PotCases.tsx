"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import Segmented from "@/components/Segmented";
import { secondaryBtn } from "@/components/ui";

/**
 * 컵의 경우의 수 (월간커피 [그림 2]): 8세트 24잔을 원두(팟) 수로 나누면. 맨 윗줄이 다른 컵, 아래 두 줄이 같은 컵.
 * 방 안에서 버튼을 누르면 화면 가득, 2팟 · 3팟 · 4팟 중 하나만 크게 (헷갈리지 않게).
 */
const POTS = [
  { pots: 2, note: "A 12잔 · B 12잔", odd: "ABABABAB", pair: "BABABABA" },
  { pots: 3, note: "A · B · C 8잔씩", odd: "CBACABCC", pair: "AABBCCAB" },
  { pots: 4, note: "A · B · C · D 6잔씩", odd: "DBCDABAC", pair: "AABBCCDD" },
] as const;

export default function PotCases() {
  const [open, setOpen] = useState(false);
  const [n, setN] = useState<2 | 3 | 4>(3);
  const p = POTS.find((x) => x.pots === n)!;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`${secondaryBtn} w-full`}>
        컵 경우의 수 보기
      </button>
      {open && (
        <div role="dialog" aria-modal aria-label="컵 경우의 수" className="fx-in fixed inset-0 z-50 flex flex-col gap-4 overflow-y-auto bg-bg px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-6">
          <div className="flex min-h-12 items-center justify-between">
            <h2 className="text-title font-bold">컵 경우의 수</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="닫기" className="flex size-12 items-center justify-center rounded-full bg-surface">
              <Icon name="x" className="size-6" />
            </button>
          </div>
          <Segmented strong label="원두(팟) 수" items={POTS.map((x) => ({ key: x.pots, label: `${x.pots}팟` }))} value={n} onChange={setN} />
          <section className="flex flex-col gap-3 rounded-card bg-surface p-4" aria-label={`${n}팟`}>
            <div className="flex items-baseline justify-between">
              <p className="text-lead font-bold">원두 {n}종</p>
              <p className="text-body text-sub">{p.note}</p>
            </div>
            <div className="grid grid-cols-8 gap-1">
              {[p.odd, p.pair, p.pair].flatMap((row, r) =>
                [...row].map((c, i) => (
                  <span key={`${r}-${i}`} className={`num flex aspect-square items-center justify-center rounded-cell text-title ${r === 0 ? "bg-accent text-on-accent" : "bg-raised text-text"}`}>
                    {c}
                  </span>
                )),
              )}
            </div>
            <div className="grid grid-cols-8 gap-1 text-center text-cap text-sub" aria-hidden>
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i}>{i + 1}세트</span>
              ))}
            </div>
          </section>
          <p className="text-body text-sub">
            <b className="text-text">진한 윗줄 = 다른 한 잔</b>, 아래 두 줄 = 같은 두 잔. 원두 {n}종이면 종류마다 잔 수가 똑같이 나뉘어요. 8세트(24잔) 기준이고 실제 컵 자리는 세트 안에서 섞여요.
          </p>
          <p className="text-cap text-sub">월간커피 「[그림 2] 컵의 경우의 수」 참고.</p>
        </div>
      )}
    </>
  );
}
