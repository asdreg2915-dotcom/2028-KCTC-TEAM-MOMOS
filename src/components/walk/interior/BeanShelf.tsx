"use client";

import { useState } from "react";
import { BEANS, type Bean } from "@/lib/walk/beans";
import BeanPack from "./BeanPack";
import ShelfTalk from "./ShelfTalk";

/** 진열장 칸 하나(봉투를 누르면 위로 살짝 들림) */
function Slot({ b, on, onTap }: { b: Bean; on: boolean; onTap: () => void }) {
  return (
    <button type="button" aria-pressed={on} aria-label={`${b.short}${b.soldOut ? " (품절)" : ""}`} className="relative flex min-h-11 flex-col items-center" onClick={onTap}>
      <span className={`block w-full transition-transform duration-300 ${on ? "-translate-y-3" : ""} ${b.soldOut ? "opacity-50" : ""}`}>
        <BeanPack pack={b.pack} className="w-full" />
      </span>
      {b.soldOut && <span className="absolute top-1/3 rounded-full bg-text px-2 text-cap font-bold text-surface">품절</span>}
      {on && <span className="absolute -bottom-1 size-2 rounded-full bg-alt" aria-hidden />}
    </button>
  );
}

/** 맨 위 칸 장식(매장 사진의 흰 철제 선반 위 알록달록 상자들 + 트로피) */
function TopDeco() {
  const box = ["var(--pack-cobalt)", "var(--pack-sun)", "var(--pack-orange)", "var(--pack-magenta)", "var(--pack-sky)", "var(--pack-leaf)"];
  return (
    <svg viewBox="0 0 320 44" className="w-full" aria-hidden>
      {box.map((c, i) => (
        <rect key={c} x={8 + i * 40} y={i % 2 ? 14 : 8} width={32} height={i % 2 ? 30 : 36} rx={2} fill={c} stroke="var(--pen)" strokeWidth={2} />
      ))}
      <path d="M262 44v-6h20v6M262 38q-8 -30 10 -30q18 0 10 30Z" fill="var(--butter-deep)" stroke="var(--pen)" strokeWidth={2} />
      <path d="M292 44v-30h20v30Z" fill="var(--porcelain)" stroke="var(--pen)" strokeWidth={2} />
    </svg>
  );
}

/**
 * 레어로우 진열장(원두 진열대 앞 보나스에게 말을 걸면 열림): 매장 사진처럼 흰 벽 + 흰 철제 선반(얇은 금속 기둥 · 선반 판).
 * 맨 위 칸 = 장식 상자 · 트로피, 아래로 원두 칸 → '사셰 파나마' 칸. 봉투를 누르면 아래 말하는 칸(ShelfTalk)에서 직원이 소개
 */
export default function BeanShelf({ onClose }: { onClose: () => void }) {
  const [pick, setPick] = useState<Bean | null>(null);
  const four = (list: Bean[]) => Array.from({ length: Math.ceil(list.length / 4) }, (_, i) => list.slice(i * 4, i * 4 + 4));
  /** 원두 칸 → 아래 '사셰 파나마' 칸(따로 이름표) */
  const groups: [string | null, Bean[][]][] = [[null, four(BEANS.filter((b) => b.kind !== "sachet"))], ["사셰 파나마", four(BEANS.filter((b) => b.kind === "sachet"))]];
  const shelf = "grid grid-cols-4 gap-2 border-b-4 border-[var(--metal)] px-2 pt-4";
  return (
    <div className="talk-in absolute inset-0 z-30 flex flex-col gap-2 bg-text/50 p-3" role="dialog" aria-label="레어로우 진열장" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div className="flex min-h-0 flex-1 flex-col rounded-card border-2 border-text bg-[var(--wall-white)] p-2">
        <div className="flex items-center justify-between gap-2 px-2 pb-2">
          <p className="text-lead font-bold">레어로우 진열장</p>
          <button type="button" className="flex size-11 items-center justify-center rounded-full bg-text text-body font-bold text-surface" aria-label="닫기" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto border-x-4 border-[var(--metal-hi)] bg-[var(--porcelain)]">
          <div className="border-b-4 border-[var(--metal)] px-2 pt-2">
            <TopDeco />
          </div>
          {groups.map(([title, rows]) => [
            title && (
              <p key={title} className="px-2 pt-3 text-cap font-bold text-sub">
                {title}
              </p>
            ),
            ...rows.map((r, i) => (
              <div key={`${title}-${i}`} className={shelf}>
                {r.map((b) => (
                  <Slot key={b.idx} b={b} on={pick?.idx === b.idx} onTap={() => setPick(pick?.idx === b.idx ? null : b)} />
                ))}
              </div>
            )),
          ])}
        </div>
      </div>
      <ShelfTalk pick={pick} />
    </div>
  );
}
