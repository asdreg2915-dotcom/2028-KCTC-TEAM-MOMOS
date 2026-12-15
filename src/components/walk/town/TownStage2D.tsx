"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import type { Look } from "@/lib/shelf/look.ts";
import type { Furn } from "@/lib/walk/interior";
import { findPath, strollOf, strollTown } from "@/lib/walk/stroll";
import { startOf, type Town, townStep } from "@/lib/walk/town";
import type { Obj } from "@/lib/walk/world";
import FurnArt from "../interior/FurnArt";
import RoomShell from "../interior/RoomShell";
import Icon from "@/components/Icon";
import { StickRing, useStick } from "../useStick";
import { Labels, Thing } from "../WorldArt";
import BldgFront from "./BldgFront";
import { bldgAt, pickSigns } from "./signs2d";
import { around, type bbox4, Hero, type Item, items, MapButton, Station } from "./stage2dParts";
import { BackBench, DestRing, StrollGround } from "./StrollGround";
import { type Cam, easeFocus, type Focus, fixedCam, labelsOf, moveCam, nextRoutePoint, pathDir } from "./strollMove";
import { TownGround, TownMiniMap } from "./TownGround";

/** 화면에 그리는 배율(기본 · '확대' 버튼) */
const ZOOM = 0.7;
const CLOSE = 1.1;
/** 초당 그림 단위(6 = 1m): 걷기는 달리기보다 조금 느리게(사용자 요청), 달리기는 시원하게 */
export const TOWN_SPEED = { walk: 260, run: 400 } as const;
/** 길을 탭해 걸어갈 때 걷기 빠르기에 곱하는 값(여유 있게) */
const STROLL_PACE = 0.75;
/** 이 크기 칸을 넘어갈 때만 화면에 그릴 물건을 다시 고름 */
const CHUNK = 300;
/** 캐릭터 둘레 이 거리 안의 건물만 자세히(간판 · 종류별 모양), 나머지는 단순한 실루엣 */
const DETAIL = 320;
/** 벤치에 이만큼 가까우면 '잠깐 앉기'(앉으면 등받이 뒤로 이만큼 들어감) */
const [BENCH_NEAR, SEAT] = [90, 18];

/**
 * 실물 지도 2D 산책: 정면에서 본 그림 건물(BldgFront, 실제 가게 이름 간판) 동네를 걸음. interior = 건물 안 가구(town.bldgs 순서),
 * door 상자 둘레 near 안이면 onNear(true). 산책 코스가 있는 장소(strollOf)는 덜어 낸 동네 + 물가 산책로,
 * 길을 탭하면 그곳까지 걸어가고(끌기는 보조), 카메라는 걷는 쪽을 조금 앞서 보여 주며 부드럽게 따라오고, 물가 벤치에 앉을 수 있음.
 */
type Zone = { box: bbox4; near: number };
/** door 가 여럿이면(실내: 나가는 곳 · 커피 바) onNear(가까운가, 몇 번째) */
type Props = { town: Town; look: Look; run: boolean; interior?: Furn[]; zoom?: number; door?: Zone | Zone[]; onNear?: (near: boolean, i: number) => void; onMeters: (m: number) => void; face?: number; pins?: ReactNode; onHero?: (x: number, y: number) => void; seat?: [number, number] | null; onStand?: () => void; focus?: [number, number] | null; children?: ReactNode };

export default function TownStage2D({ town, look, run, interior, zoom: baseZoom = ZOOM, door, onNear, onMeters, face = 0, pins, onHero, seat = null, onStand, focus = null, children }: Props) {
  const [[close, setClose], [tapped, setTapped]] = [useState(false), useState(-1)];
  const zoom = !interior && close ? CLOSE : baseZoom;
  const stroll = interior ? undefined : strollOf(town);
  const world = useMemo(() => (stroll ? strollTown(town) : town), [town, stroll]);
  const camAt = useRef({ x: 0, y: 0, z: zoom });
  const camS = useRef<Cam>({ x: 0, y: 0, z: zoom, lx: 0, ly: 0 });
  const downAt = useRef({ x: 0, y: 0 });
  const box = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const [hero, ghost] = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const dot = useRef<SVGCircleElement>(null);
  const start = useMemo(() => startOf(town), [town]);
  const pos = useRef(start);
  const path = useRef<[number, number][]>([]);
  const sitAfter = useRef(false);
  const runRef = useRef(run);
  const meterCb = useRef(onMeters);
  const nearCb = useRef(onNear);
  const doorRef = useRef(door);
  const seatRef = useRef(seat), standCb = useRef(onStand); // 실내 자리(seat)에 앉으면 그 자리에 붙어 있고, 끌면 일어남(onStand)
  const focusRef = useRef<Focus>({ at: focus, dx: 0, dy: 0 }); // 실내: 볼거리(focus, 음료 만드는 자리) 쪽으로 화면을 천천히 옮김
  const all = useMemo(() => items(world, stroll), [world, stroll]);
  const { read, stick, handlers } = useStick();
  const [chunk, setChunk] = useState(() => [Math.floor(start.x / CHUNK), Math.floor(start.y / CHUNK)]);
  const [heroY, setHeroY] = useState(start.y);
  const [moving, setMoving] = useState(false);
  const [back, setBack] = useState(true);
  const [lean, setLean] = useState(0);
  const [dest, setDest] = useState<[number, number] | null>(null);
  const [sit, setSit] = useState(false);
  const sitRef = useRef(false);
  const [benchNear, setBenchNear] = useState(false);
  // face 가 바뀌면(커피 바에서 음료를 받음) 앞을 봄 — 손에 든 잔이 보이게
  const [faced, setFaced] = useState(face);
  if (face !== faced) { setFaced(face); setBack(false); }
  useEffect(() => {
    [runRef.current, meterCb.current, nearCb.current, doorRef.current, sitRef.current, seatRef.current, standCb.current, focusRef.current.at] = [run, onMeters, onNear, door, sit, seat, onStand, focus];
  });
  const visible = useMemo(() => around(all, chunk, CHUNK), [all, chunk]);
  const front = visible.findIndex((it) => it.y > heroY);
  const split = front < 0 ? visible.length : front;
  /** 벤치에 앉기: 등받이 뒤(물 쪽)로 들어가 물을 바라봄 */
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
    const seen = { y: -1, moving: false, back: true, lean: 0, m: 0, cx: -1, cy: -1, near: -1, bench: false };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let { x: ix, y: iy } = read();
      let mag = Math.min(1, Math.hypot(ix, iy));
      let pace = Math.max(0.45, mag);
      const p = pos.current;
      if (mag > 0.15) {
        // 끌기(보조 조작)를 하면 탭한 길 · 앉기는 그만
        if (path.current.length) { path.current = []; setDest(null); }
        if (sitRef.current) setSit((sitRef.current = false));
        if (seatRef.current) { seatRef.current = null; standCb.current?.(); }
      } else if (seatRef.current) pos.current = { x: seatRef.current[0], y: seatRef.current[1] };
      else if (path.current.length && !sitRef.current) {
        const d = pathDir(path.current, p.x, p.y);
        if (d) [ix, iy, mag, pace] = [d[0], d[1], 1, runRef.current ? 1 : STROLL_PACE];
        else {
          setDest(null);
          if (sitAfter.current) sitDown();
        }
      }
      let moved = 0;
      let [vx, vy] = [0, 0];
      if (mag > 0.15 && !sitRef.current) {
        const sp = TOWN_SPEED[runRef.current ? "run" : "walk"] * Math.sqrt(6 / town.upm) * pace * dt;
        const n = townStep(world, p, (ix / mag) * sp, (iy / mag) * sp);
        moved = Math.hypot(n.x - p.x, n.y - p.y);
        [vx, vy] = [(n.x - p.x) / dt, (n.y - p.y) / dt];
        pos.current = n;
        dist += moved;
        // 탭한 길에서 벽에 막혀 못 가면 멈춤
        stuck = path.current.length && moved < sp * 0.2 ? stuck + 1 : 0;
        if (stuck > 20) { path.current = []; setDest(null); stuck = 0; }
        const isBack = iy < 0 && Math.abs(iy) > Math.abs(ix) * 0.5;
        if (isBack !== seen.back) setBack((seen.back = isBack));
        const l = ix > 0.3 ? 8 : ix < -0.3 ? -8 : 0;
        if (l !== seen.lean) setLean((seen.lean = l));
      } else if (seen.lean !== 0) setLean((seen.lean = 0));
      if ((sitRef.current || seatRef.current) && !seen.back) setBack((seen.back = true));
      if (moved > 0.01 !== seen.moving) setMoving((seen.moving = moved > 0.01));
      const { x, y } = pos.current;
      const el = box.current;
      const view: [number, number] = [el?.clientWidth ?? 390, el?.clientHeight ?? 600];
      const seat = stroll && sitRef.current ? stroll.bench.look : null;
      const c = stroll ? moveCam(camS.current, { x, y, vx, vy, dt, zoom: seat ? zoom * 0.8 : zoom, view, size: [town.w, town.h], peek: nextRoutePoint(stroll, x, y), seat }) : fixedCam(...easeFocus(focusRef.current, x, y, dt, view[0] / zoom), zoom, view, [town.w, town.h]);
      camAt.current = c;
      if (cam.current) [cam.current.style.transform] = [`scale(${c.z}) translate3d(${-c.x}px, ${-c.y}px, 0)`, cam.current.style.setProperty("--ls", String(1 / c.z))];
      const at = `translate3d(${x - 40}px, ${y - 76}px, 0)`;
      if (hero.current) hero.current.style.transform = at;
      if (ghost.current) ghost.current.style.transform = at;
      dot.current?.setAttribute("cx", String(x));
      dot.current?.setAttribute("cy", String(y));
      const ry = Math.round(y);
      if (ry !== seen.y) setHeroY((seen.y = ry));
      const kx = Math.floor(x / CHUNK);
      const ky = Math.floor(y / CHUNK);
      if (kx !== seen.cx || ky !== seen.cy) {
        [seen.cx, seen.cy] = [kx, ky];
        setChunk([kx, ky]);
      }
      const near = [doorRef.current ?? []].flat().findIndex((d) => x > d.box[0] - d.near && x < d.box[2] + d.near && y > d.box[1] - d.near && y < d.box[3] + d.near);
      if (near !== seen.near) nearCb.current?.((seen.near = near) >= 0, near);
      const bn = !!stroll && Math.hypot(x - stroll.bench.x, y - stroll.bench.y) < BENCH_NEAR;
      if (bn !== seen.bench) setBenchNear((seen.bench = bn));
      const m = Math.floor(dist / town.upm);
      if (m !== seen.m) meterCb.current((seen.m = m));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sitDown 은 ref 만 씀
  }, [town, world, stroll, read, zoom]);

  const motion = moving ? (run ? "walk-run" : "walk-step") : "idle-wait";
  const layer = { width: town.w, height: town.h, viewBox: `0 0 ${town.w} ${town.h}` };
  const [ccx, ccy] = [(chunk[0] + 0.5) * CHUNK, (chunk[1] + 0.5) * CHUNK];
  const near = (it: Item) => it.b?.k === "momos" || Math.hypot((it.base[0] + it.base[2]) / 2 - ccx, it.base[3] - ccy) < DETAIL;
  const signs = useMemo(
    () => pickSigns(world, visible.filter((it) => it.b).map((it) => ({ b: it.b as Town["bldgs"][number], bi: it.bi ?? 0 })), { close, tapped, cx: ccx, cy: ccy, near: DETAIL }),
    [world, visible, close, tapped, ccx, ccy],
  );
  useEffect(() => {
    if (tapped < 0) return;
    const id = setTimeout(() => setTapped(-1), 3000);
    return () => clearTimeout(id);
  }, [tapped]);
  /** 끌지 않고 톡 누르면: 이름 있는 건물이면 이름 3초, 산책 코스에선 누른 곳까지 걸어감(벤치를 누르면 가서 앉음). 지도 위 알약 · 목록(자식)에서 올라온 클릭은 무시 */
  const tap = (e: React.MouseEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || e.target !== e.currentTarget || Math.hypot(e.clientX - downAt.current.x, e.clientY - downAt.current.y) > 8) return;
    const c = camAt.current;
    const [wx, wy] = [(e.clientX - r.left) / c.z + c.x, (e.clientY - r.top) / c.z + c.y];
    // 캐릭터를 누르면 이동수단 고르기(onHero), 실내는 그 밖의 톡 = 아무것도 안 함
    if (Math.abs(wx - pos.current.x) < 40 && wy > pos.current.y - 84 && wy < pos.current.y + 10) return onHero?.(pos.current.x, pos.current.y);
    if (interior) return;
    const hit = bldgAt(world, wx, wy);
    if (hit >= 0 && (world.bldgs[hit].s || world.bldgs[hit].n)) setTapped(hit);
    if (!stroll) return;
    const toBench = Math.hypot(wx - stroll.bench.x, wy - (stroll.bench.y - 20)) < 70;
    const goal = toBench ? { x: stroll.bench.x, y: stroll.bench.y + 14 } : { x: wx, y: wy };
    const way = findPath(world, pos.current, goal);
    if (!way.length) return;
    if (sitRef.current) setSit((sitRef.current = false));
    path.current = way;
    sitAfter.current = toBench;
    setDest(way[way.length - 1]);
  };
  const draw = (it: Item) =>
    it.bench && stroll ? (
      <BackBench key={it.i} x={stroll.bench.x} y={stroll.bench.y} />
    ) : it.b ? (
      interior ? <FurnArt key={it.i} f={interior[it.bi ?? 0]} /> : <BldgFront key={it.i} b={it.b} upm={town.upm} detail={near(it)} sign={signs.has(it.bi ?? 0)} place={town.id} />
    ) : (
      <g key={it.i} className={it.o?.t === "tree" ? "ink-soft" : "ink-mid"}>
        <Thing o={it.o as Obj} />
      </g>
    );
  const names = labelsOf(town, stroll, close);
  return (
    <section ref={box} className="relative min-h-96 flex-1 touch-none select-none overflow-hidden rounded-card bg-raised" aria-label={stroll ? "산책 지도. 가고 싶은 곳을 누르면 그곳까지 걸어가요. 누른 채 끌어도 걸어요" : "산책 지도. 화면을 누른 채 끌면 그쪽으로 걸어요"} {...handlers} onPointerDownCapture={(e) => (downAt.current = { x: e.clientX, y: e.clientY })} onClick={tap} onScroll={(e) => e.currentTarget.scrollTo(0, 0)}>
      <div ref={cam} className="pointer-events-none absolute top-0 left-0 origin-top-left will-change-transform" style={{ width: town.w, height: town.h }}>
        <svg {...layer} className="absolute inset-0" aria-hidden>
          {interior ? <RoomShell /> : stroll ? <StrollGround town={world} stroll={stroll} /> : <TownGround town={town} />}
          {dest && <DestRing key={dest.join()} x={dest[0]} y={dest[1]} />}
          {visible.slice(0, split).map(draw)}
        </svg>
        <Hero at={hero} look={look} back={back} lean={lean} motion={sit || seat ? "idle-wait" : motion} />
        <svg {...layer} className="absolute inset-0" aria-hidden>
          {visible.slice(split).map(draw)}
          <Labels labels={names} />
          {(town.marks ?? []).filter((m) => m.st).map((m) => <Station key={m.t} x={m.x} y={m.y} name={m.t} />)}
        </svg>
        {!sit && !seat && <Hero ghost at={ghost} look={look} back={back} lean={lean} motion={motion} />}{pins}
      </div>
      <StickRing stick={stick} />
      {stroll && (benchNear || sit) && (
        <MapButton className="bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-surface/90 px-5 text-body font-bold" onTap={() => (sit ? setSit((sitRef.current = false)) : sitDown())}>
          {sit ? "일어나기" : "잠깐 앉기"}
        </MapButton>
      )}
      {!interior && (
        <MapButton className="right-3 bottom-16 w-11 bg-surface/80 text-sub" label={close ? "기본 보기" : "확대"} pressed={close} onTap={() => setClose(!close)}>
          <Icon name={close ? "zoomOut" : "zoomIn"} className="size-5" />
        </MapButton>
      )}
      {!interior && <TownMiniMap town={town} dot={dot} />}
      {children}
    </section>
  );
}
