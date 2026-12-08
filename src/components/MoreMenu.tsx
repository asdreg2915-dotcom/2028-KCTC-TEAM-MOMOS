"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

export interface MenuItem {
  label: string;
  onSelect: () => void;
  danger?: boolean;
}

/** ⋯ 메뉴: 바깥을 누르거나 Esc로 닫히고, 열면 첫 항목에 초점, 닫으면 버튼으로 돌아온다 */
export default function MoreMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      trigger.current?.focus();
    };
    const outside = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    box.current?.querySelector<HTMLButtonElement>("[role=menuitem]")?.focus();
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className="relative" ref={box}>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="더보기"
        aria-expanded={open}
        aria-haspopup="menu"
        className="-mr-3 flex size-12 items-center justify-center"
      >
        <Icon name="more" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-20 w-56 overflow-hidden rounded-btn border border-line bg-raised py-1">
          {items.map((it) => (
            <button
              key={it.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                it.onSelect();
              }}
              className={`flex min-h-12 w-full items-center gap-2 px-4 text-left text-body ${it.danger ? "text-bad" : ""}`}
            >
              {it.danger && <Icon name="x" className="size-5" />}
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
