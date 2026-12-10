"use client";

import { useEffect, useState } from "react";
import { SpoonArt } from "@/components/shelf/Spoon";
import { why, type Placement } from "@/lib/progress";
import { GRADE_NAMES } from "@/lib/shelf/grade.ts";
import type { Grade } from "@/lib/shelf/types.ts";

const ALL: Grade[] = [0, 1, 2, 3, 4];

/**
 * 스푼 등급 발표: 다섯 스푼이 빠르게 돌아가다(점점 느려짐) 내 등급에서 멈춘다. 슬롯머신처럼.
 * 1.2초 기다렸다가 30번 바뀌는 동안 간격이 60ms → 700ms 로 늘어나고 마지막이 내 등급.
 */
export default function SpoonReveal({ p, prev, onClose }: { p: Placement; prev: Grade | null; onClose: () => void }) {
  const steps = 30;
  const [i, setI] = useState(0);
  const done = i >= steps;
  // 마지막 칸이 내 등급이 되게 시작점을 맞춘다
  const shown = ((p.grade - (steps - i)) % 5 + 5) % 5 as Grade;

  useEffect(() => {
    if (done) {
      navigator.vibrate?.(p.grade >= 3 ? [80, 60, 80, 60, 200] : [120]);
      return;
    }
    navigator.vibrate?.(8);
    const t = setTimeout(() => setI((n) => n + 1), i === 0 ? 1200 : 60 + 640 * (i / steps) ** 2.4);
    return () => clearTimeout(t);
  }, [i, done, p.grade]);

  const change = prev === null ? "첫 배치" : p.grade > prev ? "▲ 승급" : p.grade < prev ? "▼ 강등" : "유지";
  return (
    <div role="dialog" aria-modal aria-label="스푼 등급 발표" className="fx-in fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-ivory px-8 text-center">
      <p className="text-lead font-bold">{p.n}번째 스푼 배치</p>
      <div className="relative flex h-60 w-40 items-center justify-center" aria-hidden>
        {done && (
          <svg viewBox="-100 -100 200 200" className="fx-rays absolute size-72 opacity-40">
            {Array.from({ length: 12 }, (_, k) => (
              <path key={k} d="M0 0 L-10 -100 L10 -100 Z" fill="var(--spoon-gold)" transform={`rotate(${k * 30})`} />
            ))}
          </svg>
        )}
        <span key={i} className={`relative ${done ? "fx-land" : "fx-spin"}`}>
          <SpoonArt grade={shown} className="h-56 w-20" />
        </span>
      </div>
      <ol className="flex gap-3" aria-hidden>
        {ALL.map((g) => (
          <li key={g} className={`flex h-16 w-8 items-center justify-center rounded-full ${g === shown ? "bg-surface ring-2 ring-accent" : "opacity-40"}`}>
            <SpoonArt grade={g} className="h-12 w-4" />
          </li>
        ))}
      </ol>
      <div className="flex min-h-24 flex-col items-center gap-2" aria-live="polite">
        {done ? (
          <>
            <p className="fx-pop text-title font-bold" style={{ animationDelay: "400ms" }}>{GRADE_NAMES[p.grade]}</p>
            <p className="fx-rise text-body font-semibold" style={{ animationDelay: "1300ms" }}>{change}</p>
            <p className="fx-rise text-cap text-sub" style={{ animationDelay: "1700ms" }}>{why(p)}</p>
          </>
        ) : (
          <p className="text-body text-sub">최근 5판으로 등급을 매기는 중…</p>
        )}
      </div>
      <button type="button" onClick={onClose} disabled={!done} style={done ? { animationDelay: "2200ms" } : undefined} className={`${done ? "fx-rise " : ""}min-h-14 rounded-full bg-accent px-12 text-lead font-bold text-on-accent active:opacity-80 disabled:opacity-30`}>
        확인
      </button>
    </div>
  );
}
