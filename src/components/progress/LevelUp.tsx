"use client";

import { useEffect } from "react";
import { levelOf } from "@/lib/progress";

const BITS = ["var(--spoon-gold)", "var(--alt)", "var(--on-accent)", "var(--spoon-diamond)", "var(--spoon-silver)"];

/** 레벨 업 화면: 빛줄기가 돌고 종이 조각이 떨어지며 새 레벨 숫자가 튀어나온다 */
export default function LevelUp({ from, count, onClose }: { from: number; count: number; onClose: () => void }) {
  const lv = levelOf(count);
  useEffect(() => {
    const t = setTimeout(() => navigator.vibrate?.([60, 40, 120]), 1000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div role="dialog" aria-modal aria-label={`레벨 업 ${lv.level}레벨`} className="fx-in fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 overflow-hidden bg-accent px-8 text-center text-on-accent">
      <svg viewBox="-100 -100 200 200" className="fx-rays pointer-events-none absolute size-full opacity-20" aria-hidden>
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d="M0 0 L-8 -140 L8 -140 Z" fill="var(--on-accent)" transform={`rotate(${i * 22.5})`} />
        ))}
      </svg>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
        {Array.from({ length: 36 }, (_, i) => (
          <rect key={i} className="fx-fall" x={(i * 37) % 100} y={(i * 13) % 30} width={1.6} height={3} rx={0.4} fill={BITS[i % BITS.length]} style={{ animationDelay: `${600 + (i % 9) * 160}ms`, transformBox: "fill-box", transformOrigin: "center" }} />
        ))}
      </svg>
      <p className="fx-pop text-title font-bold" style={{ animationDelay: "300ms" }}>LEVEL UP!</p>
      <p className="fx-pop flex items-baseline gap-2" style={{ animationDelay: "1000ms" }}>
        <span className="num-x text-stat opacity-60">LV</span>
        <span className="num-x text-clock">{lv.level}</span>
      </p>
      <p className="fx-rise text-lead font-bold" style={{ animationDelay: "1900ms" }}>
        {from} → {lv.level}레벨
      </p>
      <p className="fx-rise text-body opacity-80" style={{ animationDelay: "2300ms" }}>{lv.left ? `다음 레벨까지 ${lv.left}판` : "만렙! 400판을 채웠어요"}</p>
      <button type="button" onClick={onClose} style={{ animationDelay: "2800ms" }} className="fx-rise relative min-h-14 rounded-full bg-surface px-12 text-lead font-bold text-text active:opacity-80">
        좋아요
      </button>
    </div>
  );
}
