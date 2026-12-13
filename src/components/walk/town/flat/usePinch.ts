import { type PointerEvent, type WheelEvent, useRef } from "react";

/**
 * 두 손가락 핀치(확대 · 축소) + 마우스 휠 / 트랙패드. 두 번째 손가락이 닿는 순간부터 모든 손가락이 떨어질 때까지 '핀치 중'
 * → 그동안은 한 손가락 걷기(조이스틱) · 탭 걷기가 같이 발동하지 않게 화면이 막음(active).
 * onZoom(f) = 이번 움직임의 배율(1보다 크면 확대)
 */
export function usePinch(onZoom: (f: number) => void) {
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const gap = useRef(0);
  const active = useRef(false);
  const dist = () => {
    const [a, b] = [...pts.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  return {
    active,
    down(e: PointerEvent) {
      pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.current.size >= 2) {
        active.current = true;
        gap.current = dist();
      }
    },
    move(e: PointerEvent) {
      if (!pts.current.has(e.pointerId)) return;
      pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!active.current || pts.current.size < 2) return;
      const d = dist();
      if (gap.current > 10 && d > 10) onZoom(d / gap.current);
      gap.current = d;
    },
    up(e: PointerEvent) {
      pts.current.delete(e.pointerId);
      if (pts.current.size < 2) gap.current = 0;
    },
    /** 모든 손가락이 떨어졌는지(핀치 끝 → 다음 터치부터 다시 걷기) */
    idle() {
      if (pts.current.size === 0) active.current = false;
      return !active.current;
    },
    wheel(e: WheelEvent) {
      onZoom(Math.exp(-e.deltaY * 0.0015));
    },
  };
}
