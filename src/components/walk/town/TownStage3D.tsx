"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import Mascot from "@/components/shelf/Mascot";
import type { Look } from "@/lib/shelf/look.ts";
import { bldgTall3d, inBldg, inPoly, openYaw, startOf, type Town, townStep } from "@/lib/walk/town";
import { StickRing, useStick } from "../useStick";
import { screenOf } from "./bend3d";
import { buildScene } from "./scene3d";
import { TownMiniMap } from "./TownGround";
import { TOWN_SPEED } from "./TownStage2D";

/** 캐릭터 뒤 · 위 카메라(m, 동물의 숲처럼 높이서 내려다봄). 뒤에 건물이 있으면 그 앞까지 당겨 옴 */
const BACK = 13;
const HIGH = 13;
/** 이 거리(m) 안 가게 간판만 보임 */
const SIGN_NEAR = 45;
/** 카메라 높이(HIGH)에 닿을 만큼 높은 건물 안인지 — 낮은 집은 위로 넘겨 보므로 당기지 않음 */
const hitTall = (t: Town, x: number, y: number) => {
  if (!inBldg(t, x, y)) return false;
  return t.bldgs.some((b) => bldgTall3d(b) > HIGH - 3 && inPoly(b.p, x, y));
};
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
  /** 캐릭터 머리 위에 띄울 말풍선(들어가기 등) */
  pin?: ReactNode;
  /** 캐릭터를 누르면(이동수단 고르기) */
  onHero?: () => void;
};

export default function TownStage3D({ town, look, run, door, onNear, onMeters, pin, onHero, children }: Props) {
  const box = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const hero = useRef<HTMLDivElement>(null);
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
    const cam = new THREE.PerspectiveCamera(40, 1, 0.5, 600);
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
      while (d < BACK && !hitTall(town, pos.x - Math.sin(yaw) * d * town.upm, pos.y + Math.cos(yaw) * d * town.upm)) d += 0.5;
      reach += (Math.max(3, d - 1) - reach) * Math.min(1, dt * 6);
      const k = reach / BACK;
      cam.position.set(hx - Math.sin(yaw) * reach, HIGH - 2 * (1 - k), hz + Math.cos(yaw) * reach);
      cam.lookAt(hx + Math.sin(yaw) * 3, 0, hz - Math.cos(yaw) * 3);
      cam.updateMatrixWorld();
      built.signs.show(hx, hz, SIGN_NEAR);
      renderer.render(built.scene, cam);
      // 2D 캐릭터를 휜 세상에서 발 자리가 보이는 곳에 겹침
      const at = screenOf(cam, hx, 0, hz, host.clientWidth, host.clientHeight);
      if (hero.current) hero.current.style.transform = `translate3d(${at.x - 48}px, ${at.y - 88}px, 0)`;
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
      <div ref={hero} className="pointer-events-none absolute top-0 left-0 flex w-24 flex-col items-center">
        <div className="pointer-events-auto relative z-10 transition-transform duration-300 ease-out" style={{ transform: `rotate(${lean}deg)` }} onClick={onHero}>
          <div className={`idle ${motion}`}>
            <Mascot look={look} back={back} className="size-24" />
          </div>
        </div>
        <div className={`idle-shadow ${motion} -mt-4 h-3 w-16 rounded-full bg-text/25`} />
        {pin && <div className="absolute top-0 left-12">{pin}</div>}
      </div>
      <StickRing stick={stick} />
      <TownMiniMap town={town} dot={dot} />
      {children}
    </section>
  );
}
