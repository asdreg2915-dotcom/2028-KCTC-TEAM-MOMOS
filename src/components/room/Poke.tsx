"use client";

import { useRef, useState, type ReactNode } from "react";

/**
 * 대기실 캐릭터 만지기: 누르면 콩콩, 옆으로 끌면 끈 만큼 빙글 돌면서 고개를 갸우뚱.
 * 손을 떼면 제자리로 천천히 돌아온다. children(shadow, body) 에 지금 줄 애니메이션 클래스를 넘겨준다.
 */
export default function Poke({ idle, label, children }: { idle: string; label: string; children: (cls: string) => ReactNode }) {
  const [hop, setHop] = useState(0);
  const [hopping, setHopping] = useState(false);
  const [dx, setDx] = useState(0);
  const [held, setHeld] = useState(false);
  const start = useRef<number | null>(null);
  const moved = useRef(false);

  const end = () => {
    if (start.current === null) return;
    if (!moved.current) {
      setHop((h) => h + 1);
      setHopping(true);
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
      aria-label={`${label} 콩콩`}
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
        onAnimationEnd={(e) => hopping && e.animationName === "idle-hop" && setHopping(false)}
      >
        {children(hopping ? "poke-hop" : idle)}
      </span>
    </button>
  );
}
