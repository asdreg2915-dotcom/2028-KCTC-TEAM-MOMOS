"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import Walker from "@/components/walk/Walker";
import type { Look } from "@/lib/shelf/look.ts";
import { PACE, type Pace } from "@/lib/walk/places";

/**
 * 산책 무대: 로드뷰는 지도 앱처럼 만지는 게 아니라 '내 캐릭터가 걷는 배경'.
 * - 걷는 동안 칸마다 화면이 천천히 앞으로 다가가다(Web Animations) 다음 칸으로 넘어가 이어 걷는 느낌
 * - 화면을 옆으로 끌거나 ◀ ▶ 를 누르면 몸을 돌리고, 캐릭터도 그쪽으로 기운다
 * - 로드뷰 자체는 손가락을 받지 않는다(카카오 표시는 가리지 않음)
 */
export default function Stage({
  view,
  look,
  pace,
  hops,
  ready,
  turn,
  children,
}: {
  view: RefObject<HTMLDivElement | null>;
  look: Look;
  pace: Pace;
  hops: number;
  ready: boolean;
  turn: (deg: number) => void;
  children?: React.ReactNode;
}) {
  const [lean, setLean] = useState(0);
  const drag = useRef<{ x: number; last: number } | null>(null);
  const moving = ready && pace !== "stop";
  const cam = useRef<HTMLDivElement>(null);

  // 칸을 넘을 때마다(또는 걷기 시작) 한 걸음 길이 동안 화면이 천천히 앞으로 다가감 + 발걸음 들썩
  useEffect(() => {
    const el = cam.current;
    if (!el || !moving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = el.animate(
      [
        { transform: "scale(1) translateY(0)" },
        { transform: "scale(1.04) translateY(-3px)" },
        { transform: "scale(1.08) translateY(0)" },
        { transform: "scale(1.12) translateY(-3px)" },
        { transform: "scale(1.16) translateY(0)" },
      ],
      { duration: PACE[pace === "run" ? "run" : "walk"], easing: "linear", fill: "forwards" },
    );
    return () => a.cancel();
  }, [moving, hops, pace]);

  const nudge = (deg: number) => {
    turn(deg);
    setLean(deg > 0 ? 12 : -12);
    window.setTimeout(() => setLean(0), 450);
  };

  return (
    <section
      className="relative min-h-96 flex-1 touch-none select-none overflow-hidden rounded-card bg-raised"
      aria-label="산책 화면. 옆으로 끌면 몸을 돌려요"
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, last: e.clientX };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        turn(-(e.clientX - d.last) * 0.35);
        d.last = e.clientX;
        setLean(Math.max(-16, Math.min(16, -(e.clientX - d.x) / 5)));
      }}
      onPointerUp={() => {
        drag.current = null;
        setLean(0);
      }}
      onPointerCancel={() => {
        drag.current = null;
        setLean(0);
      }}
    >
      {/* 카메라: 걷는 동안 칸마다 앞으로 다가감 (로드뷰 상자는 그대로 두고 움직임만 다시 시작) */}
      <div ref={cam} className="pointer-events-none absolute inset-0 origin-center">
        <div ref={view} className="absolute inset-0" />
      </div>
      {/* 발밑을 조금 어둡게 깔아 캐릭터가 길 위에 선 느낌 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-text/30 to-transparent" />
      <Walker look={look} pace={ready ? pace : "stop"} lean={lean} />
      {children}
      {ready && (
        <>
          <button type="button" aria-label="왼쪽으로 돌기" onPointerDown={(e) => e.stopPropagation()} onClick={() => nudge(-35)} className="absolute bottom-24 left-3 flex size-12 items-center justify-center rounded-full bg-surface/85 text-text active:opacity-70">
            <Icon name="back" />
          </button>
          <button type="button" aria-label="오른쪽으로 돌기" onPointerDown={(e) => e.stopPropagation()} onClick={() => nudge(35)} className="absolute right-3 bottom-24 flex size-12 items-center justify-center rounded-full bg-surface/85 text-text active:opacity-70">
            <Icon name="next" />
          </button>
        </>
      )}
    </section>
  );
}
