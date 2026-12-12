"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import Mascot from "@/components/shelf/Mascot";
import type { Look } from "@/lib/shelf/look.ts";
import { inBldg, openYaw, startOf, type Town, townStep } from "@/lib/walk/town";
import { StickRing, useStick } from "../useStick";
import { buildScene } from "./scene3d";
import { TownMiniMap } from "./TownGround";
import { TOWN_SPEED } from "./TownStage2D";

/** 캐릭터 뒤 · 위 카메라(m). 뒤에 건물이 있으면 그 앞까지 당겨 옴 */
const BACK = 16;
const HIGH = 11;
/** 초당 도는 각(라디안) */
const TURN = 1.9;

/**
 * 실물 지도 3D 산책: 캐릭터 뒤를 따라가는 카메라로 동네 안을 걸음(로드뷰처럼 뒷모습).
 * 위로 끌면 앞으로, 아래로 끌면 뒤로, 옆으로 끌면 그쪽으로 몸을 돌림(키보드 ↑↓ · ←→ 같음).
 * 캐릭터는 늘 화면 아래 가운데라 2D 그림(움직임 포함)을 그대로 겹쳐 그린다.
 */
type Props = {
  town: Town;
  look: Look;
  run: boolean;
  /** 이 상자 둘레 near 단위 안에 들어오면 onNear(true) (가게 입구) */
  door?: { box: [number, number, number, number]; near: number };
  onNear?: (near: boolean) => void;
  onMeters: (m: number) => void;
  children?: ReactNode;
};

export default function TownStage3D({ town, look, run, door, onNear, onMeters, children }: Props) {
  const box = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const start = useMemo(() => startOf(town), [town]);
  const runRef = useRef(run);
  const meterCb = useRef(onMeters);
  const nearCb = useRef(onNear);
  const doorRef = useRef(door);
  const { read, stick, handlers } = useStick();
  const [moving, setMoving] = useState(false);
  const [back, setBack] = useState(true);
  const [lean, setLean] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    runRef.current = run;
    meterCb.current = onMeters;
    nearCb.current = onNear;
    doorRef.current = door;
  });

  useEffect(() => {
    const el = canvas.current;
    const host = box.current;
    if (!el || !host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const built = buildScene(town);
    const cam = new THREE.PerspectiveCamera(55, 1, 0.5, 900);
    const size = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(host);

    let pos = { ...start };
    let yaw = openYaw(town, start);
    let reach = BACK;
    let dist = 0;
    let last = performance.now();
    let raf = 0;
    const seen = { moving: false, back: true, lean: 0, m: 0, near: false };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { x: ix, y: iy } = read();
      if (Math.abs(ix) > 0.15) yaw += ix * TURN * dt;
      const fwd = -iy;
      let moved = 0;
      if (Math.abs(fwd) > 0.15) {
        const sp = TOWN_SPEED[runRef.current ? "run" : "walk"] * Math.max(0.45, Math.abs(fwd)) * Math.sign(fwd) * dt;
        const n = townStep(town, pos, Math.sin(yaw) * sp, -Math.cos(yaw) * sp);
        moved = Math.hypot(n.x - pos.x, n.y - pos.y);
        pos = n;
        dist += moved;
      }
      const isMoving = moved > 0.01 || Math.abs(ix) > 0.3;
      if (isMoving !== seen.moving) setMoving((seen.moving = isMoving));
      const isBack = fwd >= -0.15;
      if (isBack !== seen.back) setBack((seen.back = isBack));
      const l = ix > 0.3 ? 8 : ix < -0.3 ? -8 : 0;
      if (l !== seen.lean) setLean((seen.lean = l));

      const hx = pos.x / town.upm;
      const hz = pos.y / town.upm;
      let d = 1.5;
      while (d < BACK && !inBldg(town, pos.x - Math.sin(yaw) * d * town.upm, pos.y + Math.cos(yaw) * d * town.upm)) d += 0.5;
      reach += (Math.max(3, d - 1) - reach) * Math.min(1, dt * 6);
      const k = reach / BACK;
      cam.position.set(hx - Math.sin(yaw) * reach, 2 + (HIGH - 2) * k, hz + Math.cos(yaw) * reach);
      cam.lookAt(hx + Math.sin(yaw) * 8, 0.5, hz - Math.cos(yaw) * 8);
      renderer.render(built.scene, cam);
      dot.current?.setAttribute("cx", String(pos.x));
      dot.current?.setAttribute("cy", String(pos.y));
      const dr = doorRef.current;
      const near = !!dr && pos.x > dr.box[0] - dr.near && pos.x < dr.box[2] + dr.near && pos.y > dr.box[1] - dr.near && pos.y < dr.box[3] + dr.near;
      if (near !== seen.near) nearCb.current?.((seen.near = near));
      const m = Math.floor(dist / town.upm);
      if (m !== seen.m) meterCb.current((seen.m = m));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      built.dispose();
      renderer.dispose();
    };
  }, [town, start, read]);

  const motion = moving ? (run ? "walk-run" : "walk-step") : "idle-wait";

  return (
    <section ref={box} className="relative min-h-96 flex-1 touch-none select-none overflow-hidden rounded-card bg-raised" aria-label="3D 산책 지도. 위로 끌면 앞으로, 옆으로 끌면 몸을 돌려요" {...handlers}>
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden />
      {failed && <p className="absolute inset-x-4 top-1/2 rounded-card bg-surface p-4 text-center text-cap text-sub">이 기기에서는 3D 를 그릴 수 없어요. 2D 지도로 걸어 주세요.</p>}
      <div className="pointer-events-none absolute bottom-16 left-1/2 flex w-28 -translate-x-1/2 flex-col items-center">
        <div className="relative z-10 transition-transform duration-300 ease-out" style={{ transform: `rotate(${lean}deg)` }}>
          <div className={`idle ${motion}`}>
            <Mascot look={look} back={back} className="size-28" />
          </div>
        </div>
        <div className={`idle-shadow ${motion} -mt-4 h-4 w-20 rounded-full bg-text/25`} />
      </div>
      <StickRing stick={stick} />
      <TownMiniMap town={town} dot={dot} />
      <p className="pointer-events-none absolute bottom-3 left-3 max-w-60 rounded-mark bg-surface/85 px-2 text-cap text-sub">{town.src}</p>
      {children}
    </section>
  );
}
