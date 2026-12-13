"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import type { Look } from "@/lib/shelf/look.ts";
import { findPath } from "@/lib/walk/stroll";
import { bbox, startOf, type Town, townStep } from "@/lib/walk/town";
import { StickRing, useStick } from "../../useStick";
import { type bbox4, Hero, MapButton } from "../stage2dParts";
import { BackBench, DestRing } from "../StrollGround";
import { pathDir } from "../strollMove";
import { TownMiniMap } from "../TownGround";
import { TOWN_SPEED } from "../TownStage2D";
import { FlatGround } from "./FlatGround";
import { NameTags } from "./NameTags";
import Landmark from "./Landmarks";
import { usePinch } from "./usePinch";
import { type Cam, charPx, clampZ, FAR, followCam, Z0 } from "./flatCam";

/** 탭한 길을 걸어갈 때 걷기 빠르기에 곱하는 값(여유 있게) */
const PACE = 0.75;
const BENCH_NEAR = 90;
const SEAT = 18;

type Props = { town: Town; look: Look; run: boolean; door?: { box: bbox4; near: number }; onNear?: (near: boolean) => void; onMeters: (m: number) => void; children?: ReactNode };

/**
 * 영도 2D 랜드마크 지도(town.style = "flat"): 지도와 캐릭터 크기를 따로 계산 — 핀치 · −/+ 로 지도만 확대 · 축소하고
 * 캐릭터는 화면에서 거의 같은 크기(발끝이 지도 위치, 확대 · 축소해도 발 자리는 그대로). 한 손가락은 예전 그대로(끌면 걷기, 톡 누르면 그곳까지 걷기),
 * 두 손가락이 닿으면 걷기 입력은 멈춤. 카메라는 늦게 따라오며 걷는 쪽을 조금 앞서 보여 줌.
 */
export default function FlatStage2D({ town, look, run, door, onNear, onMeters, children }: Props) {
  const stroll = town.stroll;
  const start = useMemo(() => startOf(town), [town]);
  const box = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const pos = useRef(start);
  const view = useRef<Cam>({ x: 0, y: 0, z: Z0, lx: 0, ly: 0, init: false });
  const zoomTo = useRef(Z0);
  const path = useRef<[number, number][]>([]);
  const sitAfter = useRef(false);
  const sitRef = useRef(false);
  const downAt = useRef({ x: 0, y: 0, ok: true });
  const live = useRef({ run, onMeters, onNear, door });
  const { read, stick, handlers } = useStick();
  const pinch = usePinch((f) => (zoomTo.current = clampZ(zoomTo.current * f)));
  const [heroY, setHeroY] = useState(start.y);
  const [moving, setMoving] = useState(false);
  const [back, setBack] = useState(true);
  const [lean, setLean] = useState(0);
  const [far, setFar] = useState(false);
  const [zq, setZq] = useState(Z0);
  const [dest, setDest] = useState<[number, number] | null>(null);
  const [sit, setSit] = useState(false);
  const [benchNear, setBenchNear] = useState(false);
  useEffect(() => {
    live.current = { run, onMeters, onNear, door };
    sitRef.current = sit;
  });
  const sitDown = () => {
    if (!stroll) return;
    pos.current = { x: stroll.bench.x, y: stroll.bench.y - SEAT };
    path.current = [];
    setDest(null);
    setSit((sitRef.current = true));
  };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let dist = 0;
    let stuck = 0;
    if (hero.current) hero.current.style.transformOrigin = "40px 76px";
    if (ghost.current) Object.assign(ghost.current.style, { transformOrigin: "40px 76px", display: "none" });
    const seen = { y: -1, moving: false, back: true, lean: 0, m: 0, near: false, bench: false, far: false, ghost: false, zq: Z0 };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let { x: ix, y: iy } = pinch.active.current ? { x: 0, y: 0 } : read();
      let mag = Math.min(1, Math.hypot(ix, iy));
      let pace = Math.max(0.45, mag);
      const p = pos.current;
      if (mag > 0.15) {
        if (path.current.length) {
          path.current = [];
          setDest(null);
        }
        if (sitRef.current) setSit((sitRef.current = false));
      } else if (path.current.length && !sitRef.current) {
        const d = pathDir(path.current, p.x, p.y);
        if (d) [ix, iy, mag, pace] = [d[0], d[1], 1, live.current.run ? 1 : PACE];
        else {
          setDest(null);
          if (sitAfter.current) sitDown();
        }
      }
      let [vx, vy] = [0, 0];
      let moved = 0;
      if (mag > 0.15 && !sitRef.current) {
        const sp = TOWN_SPEED[live.current.run ? "run" : "walk"] * pace * dt;
        const n = townStep(town, p, (ix / mag) * sp, (iy / mag) * sp);
        moved = Math.hypot(n.x - p.x, n.y - p.y);
        [vx, vy] = [n.x - p.x, n.y - p.y];
        pos.current = n;
        dist += moved;
        stuck = path.current.length && moved < sp * 0.2 ? stuck + 1 : 0;
        if (stuck > 20) {
          path.current = [];
          setDest(null);
          stuck = 0;
        }
        const isBack = iy < 0 && Math.abs(iy) > Math.abs(ix) * 0.5;
        if (isBack !== seen.back) setBack((seen.back = isBack));
        const l = ix > 0.3 ? 8 : ix < -0.3 ? -8 : 0;
        if (l !== seen.lean) setLean((seen.lean = l));
      } else if (seen.lean) setLean((seen.lean = 0));
      if (sitRef.current && !seen.back) setBack((seen.back = true));
      if (moved > 0.01 !== seen.moving) setMoving((seen.moving = moved > 0.01));
      const { x, y } = pos.current;
      const c = view.current;
      const el = box.current;
      const [W, H] = [el?.clientWidth ?? 390, el?.clientHeight ?? 600];
      zoomTo.current = Math.max(zoomTo.current, Math.max(W / town.w, H / town.h) * 1.02);
      followCam(c, { town, x, y, vx, vy, dt, W, H, zoomTo: zoomTo.current, sitLook: sitRef.current && stroll ? stroll.bench.look : null });
      const z = c.z;
      if (cam.current) {
        cam.current.style.transform = `scale(${z}) translate3d(${-c.x}px, ${-c.y}px, 0)`;
        cam.current.style.setProperty("--ls", String(1 / z));
      }
      const hs = charPx(z) / (80 * z);
      const at = `translate3d(${x - 40}px, ${y - 76}px, 0) scale(${hs})`;
      if (hero.current) hero.current.style.transform = at;
      if (ghost.current) ghost.current.style.transform = at;
      // 건물 뒤로 들어갔을 때만 흐린 캐릭터를 위에 한 번 더(평소엔 하나만)
      const hidden = town.bldgs.some((b) => {
        const [x0, , x1, base] = bbox(b.p);
        return x > x0 - 10 && x < x1 + 10 && y < base && y > base - (x1 - x0) / 2;
      });
      if (hidden !== seen.ghost && ghost.current) ghost.current.style.display = (seen.ghost = hidden) ? "" : "none";
      dot.current?.setAttribute("cx", String(x));
      dot.current?.setAttribute("cy", String(y));
      const ry = Math.round(y);
      if (ry !== seen.y) setHeroY((seen.y = ry));
      if (z < FAR !== seen.far) setFar((seen.far = z < FAR));
      if (Math.abs(Math.log(z / seen.zq)) > 0.12) setZq((seen.zq = z));
      const d = live.current.door;
      const near = !!d && x > d.box[0] - d.near && x < d.box[2] + d.near && y > d.box[1] - d.near && y < d.box[3] + d.near;
      if (near !== seen.near) live.current.onNear?.((seen.near = near));
      const bn = !!stroll && Math.hypot(x - stroll.bench.x, y - stroll.bench.y) < BENCH_NEAR;
      if (bn !== seen.bench) setBenchNear((seen.bench = bn));
      const m = Math.floor(dist / town.upm);
      if (m !== seen.m) live.current.onMeters((seen.m = m));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sitDown · pinch 는 ref 만 씀
  }, [town, read, stroll]);

  /** 톡 누르면 그곳까지 걸어감(건물을 누르면 그 앞까지, 벤치를 누르면 가서 앉음). 핀치 직후 · 위 알약 · 버튼(자식)에서 올라온 클릭은 무시 */
  const tap = (e: React.MouseEvent) => {
    if (e.target !== e.currentTarget || !downAt.current.ok || Math.hypot(e.clientX - downAt.current.x, e.clientY - downAt.current.y) > 8) return;
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const c = view.current;
    const [wx, wy] = [(e.clientX - r.left) / c.z + c.x, (e.clientY - r.top) / c.z + c.y];
    const toBench = !!stroll && Math.hypot(wx - stroll.bench.x, wy - (stroll.bench.y - 20)) < 70;
    const goal = toBench && stroll ? { x: stroll.bench.x, y: stroll.bench.y + 14 } : { x: wx, y: wy };
    const way = findPath(town, pos.current, goal);
    if (!way.length) return;
    if (sitRef.current) setSit((sitRef.current = false));
    path.current = way;
    sitAfter.current = toBench;
    setDest(way[way.length - 1]);
  };
  const ev = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (pinch.idle()) downAt.current = { x: e.clientX, y: e.clientY, ok: true };
      pinch.down(e);
      if (pinch.active.current) {
        downAt.current.ok = false;
        handlers.onPointerCancel();
      } else handlers.onPointerDown(e);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => (pinch.move(e), !pinch.active.current && handlers.onPointerMove(e)),
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => (pinch.up(e), handlers.onPointerUp()),
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => (pinch.up(e), handlers.onPointerCancel()),
    onWheel: pinch.wheel,
  };
  const zoomBy = (f: number) => (zoomTo.current = clampZ(zoomTo.current * f));
  const layer = { width: town.w, height: town.h, viewBox: `0 0 ${town.w} ${town.h}` };
  const behind = town.bldgs.filter((b) => bbox(b.p)[3] <= heroY);
  const ahead = town.bldgs.filter((b) => bbox(b.p)[3] > heroY);
  const bench = stroll && <BackBench x={stroll.bench.x} y={stroll.bench.y} />;
  const benchFront = !!stroll && stroll.bench.y > heroY;

  return (
    <section ref={box} className="relative min-h-96 flex-1 touch-none select-none overflow-hidden rounded-card bg-raised" aria-label="산책 지도. 가고 싶은 곳을 누르면 그곳까지 걸어가요. 누른 채 끌어도 걷고, 두 손가락으로 확대 · 축소해요" {...ev} onClick={tap}>
      <div ref={cam} className="pointer-events-none absolute top-0 left-0 origin-top-left will-change-transform" style={{ width: town.w, height: town.h }}>
        <svg {...layer} className="absolute inset-0" aria-hidden>
          <FlatGround town={town} />
          {dest && <DestRing x={dest[0]} y={dest[1]} />}
          {!benchFront && bench}
          {behind.map((b, i) => <Landmark key={i} b={b} far={far} />)}
        </svg>
        <Hero at={hero} look={look} back={back} lean={lean} motion={moving && !sit ? (run ? "walk-run" : "walk-step") : "idle-wait"} />
        <svg {...layer} className="absolute inset-0" aria-hidden>
          {ahead.map((b, i) => <Landmark key={i} b={b} far={far} />)}
          {benchFront && bench}
        </svg>
        <NameTags town={town} z={zq} />
        <Hero ghost at={ghost} look={look} back={back} lean={lean} motion="idle-wait" />
      </div>
      <StickRing stick={stick} />
      {stroll && (benchNear || sit) && (
        <MapButton className="bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-surface/90 px-5 text-body font-bold" onTap={() => (sit ? setSit((sitRef.current = false)) : sitDown())}>
          {sit ? "일어나기" : "잠깐 앉기"}
        </MapButton>
      )}
      <MapButton className="right-3 bottom-28 w-11 bg-surface/80 text-sub" label="확대" onTap={() => zoomBy(1.4)}>
        <Icon name="plus" className="size-5" />
      </MapButton>
      <MapButton className="right-3 bottom-16 w-11 bg-surface/80 text-sub" label="축소" onTap={() => zoomBy(1 / 1.4)}>
        <Icon name="minus" className="size-5" />
      </MapButton>
      <TownMiniMap town={town} dot={dot} />
      {children}
    </section>
  );
}
