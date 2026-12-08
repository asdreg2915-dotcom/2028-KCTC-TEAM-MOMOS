"use client";

import { useEffect, useRef } from "react";

/** 아래에서 올라오는 선택 판. Esc · 바깥 누르면 닫힌다. 열리면 첫 버튼에 초점 */
export default function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-text/40" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal aria-label={title} className="gate-in flex w-full max-w-md flex-col gap-3 rounded-t-card bg-surface p-4 pb-[max(env(safe-area-inset-bottom),1.5rem)]">
        <div className="flex items-center justify-between">
          <h2 className="text-lead font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="inline-flex min-h-11 min-w-11 items-center justify-center text-body font-semibold text-sub">
            닫기
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
