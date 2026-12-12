"use client";

import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";

const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0],
};
/** 조이스틱이 이만큼(px) 끌리면 최고 속도 */
const REACH = 56;

export type Stick = { ox: number; oy: number; kx: number; ky: number };

/**
 * 산책 조작(2D · 3D 공용): 화면 아무 데나 누른 채 끌면 그쪽으로(조이스틱), 키보드 화살표 · WASD.
 * read() = 지금 방향 {x, y}(길이 0~1, 화면 기준 오른쪽 · 아래가 +)
 */
export function useStick() {
  const input = useRef({ x: 0, y: 0 });
  const keys = useRef(new Set<string>());
  const [stick, setStick] = useState<Stick | null>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => KEYS[e.key] && (keys.current.add(e.key), e.preventDefault());
    const up = (e: KeyboardEvent) => keys.current.delete(e.key);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const read = useCallback(() => {
    let kx = 0;
    let ky = 0;
    keys.current.forEach((k) => {
      kx += KEYS[k]?.[0] ?? 0;
      ky += KEYS[k]?.[1] ?? 0;
    });
    if (kx || ky) return { x: kx / Math.hypot(kx, ky), y: ky / Math.hypot(kx, ky) };
    return input.current;
  }, []);

  const release = () => {
    input.current = { x: 0, y: 0 };
    setStick(null);
  };
  const handlers = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.setPointerCapture(e.pointerId);
      setStick({ ox: e.clientX - r.left, oy: e.clientY - r.top, kx: 0, ky: 0 });
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (!stick) return;
      const r = e.currentTarget.getBoundingClientRect();
      let dx = e.clientX - r.left - stick.ox;
      let dy = e.clientY - r.top - stick.oy;
      const len = Math.hypot(dx, dy);
      if (len > REACH) [dx, dy] = [(dx / len) * REACH, (dy / len) * REACH];
      input.current = { x: dx / REACH, y: dy / REACH };
      setStick({ ...stick, kx: dx, ky: dy });
    },
    onPointerUp: release,
    onPointerCancel: release,
  };
  return { read, stick, handlers };
}

/** 누른 자리에 보이는 조이스틱 동그라미 */
export function StickRing({ stick }: { stick: Stick | null }) {
  if (!stick) return null;
  return (
    <div className="pointer-events-none absolute size-28 rounded-full border-2 border-surface/80 bg-text/10" style={{ left: stick.ox - 56, top: stick.oy - 56 }}>
      <div className="absolute top-8 left-8 size-12 rounded-full bg-surface/90" style={{ transform: `translate(${stick.kx}px, ${stick.ky}px)` }} />
    </div>
  );
}
