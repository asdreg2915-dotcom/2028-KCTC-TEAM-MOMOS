"use client";

import { useRef, useState, type ReactNode } from "react";

/**
 * 대기실 캐릭터 만지기: 누르면 콩콩, 옆으로 끌면 끈 만큼 빙글 돌면서 고개를 갸우뚱.
 * 손을 떼면 제자리로 천천히 돌아온다. children(shadow, body) 에 지금 줄 애니메이션 클래스를 넘겨준다.
 * onTap 이 있으면(다른 사람 칸) 누름 = 그 사람에게 원두 콩알 던지기, hit 가 늘면(콩알에 맞음) 휘청.
 */
export default function Poke({ idle, label, children, onTap, hit = 0 }: { idle: string; label: string; children: (cls: string) => ReactNode; onTap?: () => void; hit?: number }) {
  const [hop, setHop] = useState(0);
  const [hopping, setHopping] = useState(false);
  const [seenHit, setSeenHit] = useState(hit);
  const [hitting, setHitting] = useState(false);
  if (hit !== seenHit) {
    setSeenHit(hit);
    setHitting(true);
    setHop((h) => h + 1);
  }
  const [dx, setDx] = useState(0);
  const [held, setHeld] = useState(false);
  const start = useRef<number | null>(null);
  const moved = useRef(false);

  const end = () => {
    if (start.current === null) return;
    if (!moved.current) {
      if (onTap) onTap();
      else {
        setHop((h) => h + 1);
        setHopping(true);
      }
      navigator.vibrate?.(15);
    }
    start.current = null;
    setHeld(false);
    setDx(0);
  };

  // 1px 끌면 2도 돌고, 갸우뚱은 ±18도까지
  const tilt = Math.max(-18, Math.min(18, dx / 4));
  return (
    <button
      type="button"
      aria-label={onTap ? `${label}에게 원두 콩알 던지기` : `${label} 콩콩`}
      className="poke relative flex h-24 w-full items-end justify-center"
      onPointerDown={(e) => {
        start.current = e.clientX;
        moved.current = false;
        setHeld(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (start.current === null) return;
        const d = e.clientX - start.current;
        if (Math.abs(d) > 6) moved.current = true;
        if (moved.current) setDx(d);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        if (onTap) return onTap();
        setHop((h) => h + 1);
        setHopping(true);
      }}
    >
      <span
        key={`h${hop}`}
        className="relative flex h-24 w-full items-end justify-center"
        style={{
          transform: `perspective(400px) rotateY(${dx * 2}deg) rotate(${tilt}deg)`,
          transformOrigin: "50% 100%",
          transition: held ? "none" : "transform 700ms cubic-bezier(0.3, 1.4, 0.5, 1)",
        }}
        onAnimationEnd={(e) => {
          if (hopping && e.animationName === "idle-hop") setHopping(false);
          if (hitting && e.animationName === "bean-hit") setHitting(false);
        }}
      >
        {children(hitting ? "bean-hit" : hopping ? "poke-hop" : idle)}
      </span>
    </button>
  );
}
