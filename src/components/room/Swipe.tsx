"use client";

import { useRef, useState, type ReactNode } from "react";

/** 옆으로 밀어 없애는 카드. 세로 스크롤은 그대로 (touch-action: pan-y) */
export default function Swipe({ onDismiss, children }: { onDismiss: () => void; children: ReactNode }) {
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const [dx, setDx] = useState(0);
  const [gone, setGone] = useState(0);
  const [drag, setDrag] = useState(false);

  const end = () => {
    if (!start.current) return;
    start.current = null;
    setDrag(false);
    if (Math.abs(dx) > 96) {
      setGone(Math.sign(dx));
      setTimeout(onDismiss, 180);
    } else setDx(0);
  };

  return (
    <div
      className="touch-pan-y select-none"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s || s.id !== e.pointerId) return;
        const x = e.clientX - s.x;
        if (Math.abs(x) > 8 && Math.abs(x) > Math.abs(e.clientY - s.y)) {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag(true);
          setDx(x);
        }
      }}
      onPointerUp={end}
      onPointerCancel={end}
      style={{
        transform: gone ? `translateX(${gone * 120}%)` : `translateX(${dx}px)`,
        opacity: gone ? 0 : 1 - Math.min(Math.abs(dx) / 300, 0.6),
        transition: drag ? "none" : "transform 180ms ease-out, opacity 180ms ease-out",
      }}
    >
      {children}
    </div>
  );
}
