"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import Mascot from "@/components/shelf/Mascot";
import type { Look } from "@/lib/shelf/look.ts";
import { camera, frontIndex, sortObjs, SPEED, step, UNIT_PER_M, type World } from "@/lib/walk/world";
import MiniMap from "./MiniMap";
import { Ground, Labels, Thing } from "./WorldArt";

const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0],
};
/** 조이스틱이 이만큼(px) 끌리면 최고 속도 */
const REACH = 56;
/** 화면에 그리는 배율: 1보다 작게 해 동네를 넓게 내려다봄 */
const ZOOM = 0.62;

/**
 * 그림 지도 산책(옛날 탑다운 게임처럼): 화면 아무 데나 누른 채 끌면 그쪽으로 걷고, 놓으면 멈춤.
 * 건물 · 나무보다 북쪽에 서면 그 뒤로 가려지고, 고가 철길 · 큰 다리는 머리 위로 지나간다.
 * 위치 · 카메라는 매 프레임 ref 로 옮기고, 화면(React)은 앞뒤 순서 · 방향이 바뀔 때만 다시 그린다.
 */
export default function WorldStage({ world, look, run, onMeters, children }: { world: World; look: Look; run: boolean; onMeters: (m: number) => void; children?: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const pos = useRef({ ...world.start });
  const input = useRef({ x: 0, y: 0 });
  const keys = useRef(new Set<string>());
  const runRef = useRef(run);
  const meterCb = useRef(onMeters);
  const things = useMemo(() => sortObjs(world.objs.filter((o) => o.t !== "over")), [world]);
  const overs = useMemo(() => world.objs.filter((o) => o.t === "over"), [world]);
  const [front, setFront] = useState(() => frontIndex(things, world.start.y));
  const [moving, setMoving] = useState(false);
  const [back, setBack] = useState(true);
  const [lean, setLean] = useState(0);
  const [stick, setStick] = useState<{ ox: number; oy: number; kx: number; ky: number } | null>(null);

  useEffect(() => {
    runRef.current = run;
    meterCb.current = onMeters;
  });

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

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let dist = 0;
    const seen = { front: -1, moving: false, back: true, lean: 0, m: 0 };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let { x: ix, y: iy } = input.current;
      let kx = 0;
      let ky = 0;
      keys.current.forEach((k) => {
        kx += KEYS[k]?.[0] ?? 0;
        ky += KEYS[k]?.[1] ?? 0;
      });
      if (kx || ky) [ix, iy] = [kx / Math.hypot(kx, ky), ky / Math.hypot(kx, ky)];
      const mag = Math.min(1, Math.hypot(ix, iy));
      const p = pos.current;
      let moved = 0;
      if (mag > 0.15) {
        const sp = SPEED[runRef.current ? "run" : "walk"] * Math.max(0.45, mag) * dt;
        const n = step(world, p, (ix / mag) * sp, (iy / mag) * sp);
        moved = Math.hypot(n.x - p.x, n.y - p.y);
        pos.current = n;
        dist += moved;
        const isBack = iy < 0 && Math.abs(iy) > Math.abs(ix) * 0.5;
        if (isBack !== seen.back) setBack((seen.back = isBack));
        const l = ix > 0.3 ? 8 : ix < -0.3 ? -8 : 0;
        if (l !== seen.lean) setLean((seen.lean = l));
      } else if (seen.lean !== 0) setLean((seen.lean = 0));
      const isMoving = moved > 0.01;
      if (isMoving !== seen.moving) setMoving((seen.moving = isMoving));

      const el = box.current;
      const c = camera(world, pos.current, (el?.clientWidth ?? 390) / ZOOM, (el?.clientHeight ?? 600) / ZOOM);
      if (cam.current) cam.current.style.transform = `scale(${ZOOM}) translate3d(${-c.x}px, ${-c.y}px, 0)`;
      if (hero.current) hero.current.style.transform = `translate3d(${pos.current.x - 48}px, ${pos.current.y - 90}px, 0)`;
      dot.current?.setAttribute("cx", String(pos.current.x));
      dot.current?.setAttribute("cy", String(pos.current.y));
      const f = frontIndex(things, pos.current.y);
      if (f !== seen.front) setFront((seen.front = f));
      const m = Math.floor(dist / UNIT_PER_M);
      if (m !== seen.m) meterCb.current((seen.m = m));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [world, things]);

  const motion = moving ? (run ? "walk-run" : "walk-step") : "idle-wait";
  const layer = { width: world.w, height: world.h, viewBox: `0 0 ${world.w} ${world.h}` };
  const release = () => {
    input.current = { x: 0, y: 0 };
    setStick(null);
  };

  return (
    <section
      ref={box}
      className="relative min-h-96 flex-1 touch-none select-none overflow-hidden rounded-card"
      style={{ background: world.base }}
      aria-label="산책 지도. 화면을 누른 채 끌면 그쪽으로 걸어요"
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.setPointerCapture(e.pointerId);
        setStick({ ox: e.clientX - r.left, oy: e.clientY - r.top, kx: 0, ky: 0 });
      }}
      onPointerMove={(e) => {
        if (!stick) return;
        const r = e.currentTarget.getBoundingClientRect();
        let dx = e.clientX - r.left - stick.ox;
        let dy = e.clientY - r.top - stick.oy;
        const len = Math.hypot(dx, dy);
        if (len > REACH) [dx, dy] = [(dx / len) * REACH, (dy / len) * REACH];
        input.current = { x: dx / REACH, y: dy / REACH };
        setStick({ ...stick, kx: dx, ky: dy });
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div ref={cam} className="pointer-events-none absolute top-0 left-0 origin-top-left will-change-transform" style={{ width: world.w, height: world.h }}>
        <svg {...layer} className="absolute inset-0" aria-hidden>
          <Ground world={world} />
          {things.slice(0, front).map((o, i) => (
            <Thing key={i} o={o} />
          ))}
        </svg>
        <div ref={hero} className="absolute top-0 left-0 flex w-24 flex-col items-center">
          <div className="relative z-10 transition-transform duration-300 ease-out" style={{ transform: `rotate(${lean}deg)` }}>
            <div className={`idle ${motion}`}>
              <Mascot look={look} back={back} className="size-24" />
            </div>
          </div>
          <div className={`idle-shadow ${motion} -mt-3 h-3 w-16 rounded-full bg-text/25`} />
        </div>
        <svg {...layer} className="absolute inset-0" aria-hidden>
          {things.slice(front).map((o, i) => (
            <Thing key={front + i} o={o} />
          ))}
          {overs.map((o, i) => (
            <Thing key={`o${i}`} o={o} />
          ))}
          <Labels labels={world.labels} />
        </svg>
      </div>

      {stick && (
        <div className="pointer-events-none absolute size-28 rounded-full border-2 border-surface/80 bg-text/10" style={{ left: stick.ox - 56, top: stick.oy - 56 }}>
          <div className="absolute top-8 left-8 size-12 rounded-full bg-surface/90" style={{ transform: `translate(${stick.kx}px, ${stick.ky}px)` }} />
        </div>
      )}
      <MiniMap world={world} dot={dot} />
      {children}
    </section>
  );
}
