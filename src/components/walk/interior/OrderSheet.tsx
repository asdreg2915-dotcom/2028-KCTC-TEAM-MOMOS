"use client";

import { CAFE_MENU, type CafeDrink } from "@/lib/walk/cafeMenu";

/** 커피 바 앞 '주문하기' → 스마트오더 메뉴(영도 로스터리&커피바에 실제로 있는 음료만, 가격 · 결제 없음). 고르면 바리스타가 만들기 시작 */
export default function OrderSheet({ onPick, onClose }: { onPick: (d: CafeDrink) => void; onClose: () => void }) {
  return (
    <div className="fx-rise absolute inset-x-3 bottom-3 flex max-h-full flex-col gap-3 overflow-y-auto rounded-card bg-surface p-4" role="dialog" aria-label="주문하기" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <p className="text-lead font-bold">주문하기</p>
          <p className="text-cap text-sub">모모스 로스터리&커피바 스마트오더</p>
        </div>
        <button type="button" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-raised text-body font-bold" aria-label="닫기" onClick={onClose}>
          ✕
        </button>
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {CAFE_MENU.map((d) => (
          <li key={d.id}>
            <button type="button" className="flex min-h-16 w-full flex-col items-start gap-1 rounded-btn bg-raised p-3 text-left" onClick={() => onPick(d)}>
              <span className="flex items-center gap-2 text-body font-bold">
                <span className="size-3 shrink-0 rounded-full border border-text/40" style={{ background: d.color }} aria-hidden />
                {d.name}
              </span>
              <span className="text-cap text-sub">{d.note}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
