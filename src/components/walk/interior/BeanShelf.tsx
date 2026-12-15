"use client";

import { useState } from "react";
import { primaryBtn } from "@/components/ui";
import { BEANS, type Bean, KIND_LABEL, shopUrl, won } from "@/lib/walk/beans";
import BeanPack from "./BeanPack";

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

/**
 * 원두 진열장(로스터리 안 원두 진열대 앞에서 열림): 나무 진열장이 크게 → 봉투를 눌러 고르고 → 아래 설명 카드
 * (숍 글 그대로: 이름 · 종류 · 컵 노트 · 무게 · 가격, 숍에 설명이 있는 것만 설명) → '구매하러 가기'는 모모스 공식 숍 그 상품(새 창)
 */
export default function BeanShelf({ onClose }: { onClose: () => void }) {
  const [pick, setPick] = useState<Bean | null>(null);
  const four = (list: Bean[]) => Array.from({ length: Math.ceil(list.length / 4) }, (_, i) => list.slice(i * 4, i * 4 + 4));
  /** 원두 칸 → 아래 '사셰 파나마' 칸(따로 이름표) */
  const groups: [string | null, Bean[][]][] = [[null, four(BEANS.filter((b) => b.kind !== "sachet"))], ["사셰 파나마", four(BEANS.filter((b) => b.kind === "sachet"))]];
  return (
    <div className="talk-in absolute inset-0 z-30 flex flex-col gap-2 bg-text/50 p-3" role="dialog" aria-label="레어로우 진열장" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div className="flex min-h-0 flex-1 flex-col rounded-card border-2 border-text bg-[var(--rattan)] p-2">
        <div className="flex items-center justify-between gap-2 px-2 pb-2">
          <p className="text-lead font-bold text-[var(--porcelain)]">레어로우 진열장</p>
          <button type="button" className="flex size-11 items-center justify-center rounded-full bg-surface text-body font-bold" aria-label="닫기" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto rounded-btn bg-[var(--ivory)] p-2">
          {groups.map(([title, rows]) =>
            [
              title && <p key={title} className="px-1 pt-2 text-cap font-bold text-sub">{title}</p>,
              ...rows.map((r, i) => (
                <div key={`${title}-${i}`} className="grid grid-cols-4 gap-2 border-b-4 border-[var(--rattan-deep)] px-1 pt-4">
                  {r.map((b) => (
                    <Slot key={b.idx} b={b} on={pick?.idx === b.idx} onTap={() => setPick(pick?.idx === b.idx ? null : b)} />
                  ))}
                </div>
              )),
            ],
          )}
        </div>
      </div>
      {pick ? (
        <div key={pick.idx} className="fx-rise flex shrink-0 flex-col gap-2 rounded-card border-2 border-text bg-surface p-4">
          <div className="flex items-start gap-3">
            <BeanPack pack={pick.pack} className="w-14 shrink-0" />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-cap font-bold text-alt">{KIND_LABEL[pick.kind]}</span>
              <p className="text-body font-bold">{pick.name}</p>
              <p className="text-cap text-sub">
                {pick.sizes.join(" · ")} · {won(pick.price)}~
              </p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-1" aria-label="컵 노트">
            {pick.notes.map((n) => (
              <li key={n} className="rounded-full bg-raised px-2 py-0.5 text-cap whitespace-nowrap">{n}</li>
            ))}
          </ul>
          {pick.desc && <p className="text-cap text-sub">{pick.desc}</p>}
          {pick.soldOut ? (
            <span className={`${primaryBtn} opacity-40`} aria-disabled>품절이에요</span>
          ) : (
            <a className={primaryBtn} href={shopUrl(pick)} target="_blank" rel="noopener noreferrer">구매하러 가기 ↗</a>
          )}
        </div>
      ) : (
        <p className="shrink-0 rounded-card bg-surface px-4 py-3 text-cap text-sub">봉투를 눌러 원두를 골라 보세요</p>
      )}
    </div>
  );
}
