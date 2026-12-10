"use client";

import Link from "next/link";
import { useEffect } from "react";
import Cup from "@/components/shelf/Cup";
import { GOALS } from "@/lib/shelf/goals.ts";
import type { CupId } from "@/lib/shelf/types.ts";

/** 세션을 끝내고 목표를 채웠을 때: 빛줄기 뒤로 컵이 튀어 오르고 어떤 목표였는지 보여 준다 */
export default function CupReward({ cups, onClose }: { cups: CupId[]; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(() => navigator.vibrate?.([40, 30, 40, 30, 160]), 1300);
    return () => clearTimeout(t);
  }, []);
  const goals = cups.map((id) => GOALS.find((g) => g.id === id)).filter((g) => !!g);
  return (
    <div role="dialog" aria-modal aria-label="새 컵" className="fx-in fixed inset-0 z-50 flex flex-col items-center justify-center-safe gap-6 overflow-y-auto bg-ivory px-6 py-12 text-center">
      <p className="fx-pop text-title font-bold" style={{ animationDelay: "300ms" }}>{goals.length > 1 ? `컵 ${goals.length}개를 받았어요!` : "새 컵을 받았어요!"}</p>
      <div className="relative flex size-56 shrink-0 items-center justify-center" aria-hidden>
        <svg viewBox="-100 -100 200 200" className="fx-rays absolute size-72 opacity-40">
          {Array.from({ length: 12 }, (_, k) => (
            <path key={k} d="M0 0 L-10 -100 L10 -100 Z" fill="var(--spoon-gold)" transform={`rotate(${k * 30})`} />
          ))}
        </svg>
        <span className="fx-land relative" style={{ animationDelay: "1000ms" }}>
          <Cup id={goals[0].id} className="soft-drop size-48" />
        </span>
      </div>
      <ul className="flex w-full max-w-sm shrink-0 flex-col gap-2">
        {goals.map((g, i) => (
          <li key={g.id} className="fx-rise flex items-center gap-3 rounded-card bg-surface p-3 text-left" style={{ animationDelay: `${2000 + Math.min(i, 5) * 300}ms` }}>
            {goals.length > 1 && <Cup id={g.id} className="size-12 shrink-0" />}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-body font-bold">{g.cup}</span>
              <span className="text-cap text-sub">
                {g.title} · {g.rule}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <div className="fx-rise flex w-full max-w-sm shrink-0 flex-col gap-2" style={{ animationDelay: `${2400 + Math.min(goals.length, 6) * 300}ms` }}>
        <Link href="/shelf" onClick={onClose} className="flex min-h-14 items-center justify-center rounded-full bg-accent text-lead font-bold text-on-accent active:opacity-80">
          내 선반에 올리러 가기
        </Link>
        <button type="button" onClick={onClose} className="min-h-12 text-body font-semibold text-sub">
          나중에
        </button>
      </div>
    </div>
  );
}
