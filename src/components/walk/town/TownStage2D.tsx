"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import Mascot from "@/components/shelf/Mascot";
import type { Look } from "@/lib/shelf/look.ts";
import type { Furn } from "@/lib/walk/interior";
import { bbox, startOf, type Town, townStep } from "@/lib/walk/town";
import type { Obj, Tree } from "@/lib/walk/world";
import FurnArt from "../interior/FurnArt";
import RoomShell from "../interior/RoomShell";
import Icon from "@/components/Icon";
import { StickRing, useStick } from "../useStick";
import { Labels, Thing } from "../WorldArt";
import BldgFront from "./BldgFront";
import { TownGround, TownMiniMap } from "./TownGround";
import { bldgAt, pickSigns } from "./signs2d";

/** 화면에 그리는 배율(기본 · '확대' 버튼) */
const ZOOM = 0.7;
const CLOSE = 1.1;
/** 초당 그림 단위(6 = 1m): 걷기는 달리기보다 조금 느리게(사용자 요청), 달리기는 시원하게 */
export const TOWN_SPEED = { walk: 260, run: 400 } as const;
/** 이 크기 칸을 넘어갈 때만 화면에 그릴 물건을 다시 고름 */
const CHUNK = 300;
/** 캐릭터 둘레 이 거리 안의 건물만 자세히(간판 · 종류별 모양), 나머지는 단순한 실루엣 */
const DETAIL = 320;

type Item = { base: bbox4; i: number; b?: Town["bldgs"][number]; bi?: number; o?: Obj };
type bbox4 = [number, number, number, number];
const TREE_KINDS: Tree["kind"][] = ["round", "round", "cherry", "pine"];

/** 건물 · 나무 · 소품을 바닥선(남쪽 끝) 순서로 */
function items(t: Town): (Item & { y: number })[] {
  const out: (Item & { y: number })[] = [];
  t.bldgs.forEach((b, bi) => {
    const bb = bbox(b.p);
    out.push({ base: bb, y: bb[3], b, bi, i: out.length });
  });
  for (let k = 0; k < t.trees.length; k += 2) {
    const x = t.trees[k];
    const y = t.trees[k + 1];
    out.push({ base: [x - 34, y - 110, x + 34, y], y, o: { t: "tree", x, y, kind: TREE_KINDS[(x * 3 + y) % 4] }, i: out.length });
  }
  for (const p of t.props) out.push({ base: [p.x - 100, p.y - 140, p.x + 100, p.y + 20], y: p.y, o: { t: "prop", x: p.x, y: p.y, kind: p.k }, i: out.length });
  return out.sort((a, z) => a.y - z.y);
}

/**
 * 실물 지도 2D 산책: 정면에서 본 그림 건물(BldgFront, 실제 가게 이름 간판) 동네를 조이스틱으로 걸음.
 * 캐릭터 둘레만 그리고(칸이 바뀔 때만 다시 고름), 캐릭터보다 남쪽 물건은 앞 층에.
 */
type Props = {
  town: Town;
  look: Look;
  run: boolean;
  /** 건물 안(가구 = town.bldgs 와 같은 순서) */
  interior?: Furn[];
  /** 화면 배율(기본 ZOOM) */
  zoom?: number;
  /** 이 상자 둘레 near 단위 안에 들어오면 onNear(true) */
  door?: { box: bbox4; near: number };
  onNear?: (near: boolean) => void;
  onMeters: (m: number) => void;
  children?: ReactNode;
};

export default function TownStage2D({ town, look, run, interior, zoom: baseZoom = ZOOM, door, onNear, onMeters, children }: Props) {
  const [close, setClose] = useState(false);
  const [tapped, setTapped] = useState(-1);
  const zoom = !interior && close ? CLOSE : baseZoom;
  const camAt = useRef({ x: 0, y: 0 });
  const downAt = useRef({ x: 0, y: 0 });
  const box = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const start = useMemo(() => startOf(town), [town]);
  const pos = useRef(start);
  const runRef = useRef(run);
  const meterCb = useRef(onMeters);
  const nearCb = useRef(onNear);
  const doorRef = useRef(door);
  const all = useMemo(() => items(town), [town]);
  const { read, stick, handlers } = useStick();
  const [chunk, setChunk] = useState(() => [Math.floor(start.x / CHUNK), Math.floor(start.y / CHUNK)]);
  const [heroY, setHeroY] = useState(start.y);
  const [moving, setMoving] = useState(false);
  const [back, setBack] = useState(true);
  const [lean, setLean] = useState(0);

  useEffect(() => {
    runRef.current = run;
    meterCb.current = onMeters;
    nearCb.current = onNear;
    doorRef.current = door;
  });

  const visible = useMemo(() => {
    const vw = 1400;
    const vh = 1700;
    const cx = (chunk[0] + 0.5) * CHUNK;
    const cy = (chunk[1] + 0.5) * CHUNK;
    return all.filter((it) => it.base[2] > cx - vw && it.base[0] < cx + vw && it.base[3] > cy - vh && it.base[1] < cy + vh);
  }, [all, chunk]);
  const front = visible.findIndex((it) => it.y > heroY);
  const split = front < 0 ? visible.length : front;

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let dist = 0;
    const seen = { y: -1, moving: false, back: true, lean: 0, m: 0, cx: -1, cy: -1, near: false };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { x: ix, y: iy } = read();
      const mag = Math.min(1, Math.hypot(ix, iy));
      const p = pos.current;
      let moved = 0;
      if (mag > 0.15) {
        const sp = TOWN_SPEED[runRef.current ? "run" : "walk"] * Math.sqrt(6 / town.upm) * Math.max(0.45, mag) * dt;
        const n = townStep(town, p, (ix / mag) * sp, (iy / mag) * sp);
        moved = Math.hypot(n.x - p.x, n.y - p.y);
        pos.current = n;
        dist += moved;
        const isBack = iy < 0 && Math.abs(iy) > Math.abs(ix) * 0.5;
        if (isBack !== seen.back) setBack((seen.back = isBack));
        const l = ix > 0.3 ? 8 : ix < -0.3 ? -8 : 0;
        if (l !== seen.lean) setLean((seen.lean = l));
      } else if (seen.lean !== 0) setLean((seen.lean = 0));
      if (moved > 0.01 !== seen.moving) setMoving((seen.moving = moved > 0.01));
      const { x, y } = pos.current;
      const el = box.current;
      const vw = (el?.clientWidth ?? 390) / zoom;
      const vh = (el?.clientHeight ?? 600) / zoom;
      const fit = (c: number, view: number, size: number) => (size <= view ? (size - view) / 2 : Math.min(Math.max(c, 0), size - view));
      const cx = fit(x - vw / 2, vw, town.w);
      const cy = fit(y - vh * 0.58, vh, town.h);
      camAt.current = { x: cx, y: cy };
      if (cam.current) cam.current.style.transform = `scale(${zoom}) translate3d(${-cx}px, ${-cy}px, 0)`;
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
      const d = doorRef.current;
      const near = !!d && x > d.box[0] - d.near && x < d.box[2] + d.near && y > d.box[1] - d.near && y < d.box[3] + d.near;
      if (near !== seen.near) nearCb.current?.((seen.near = near));
      const m = Math.floor(dist / town.upm);
      if (m !== seen.m) meterCb.current((seen.m = m));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [town, read, zoom]);

  const motion = moving ? (run ? "walk-run" : "walk-step") : "idle-wait";
  const layer = { width: town.w, height: town.h, viewBox: `0 0 ${town.w} ${town.h}` };
  const ccx = (chunk[0] + 0.5) * CHUNK;
  const ccy = (chunk[1] + 0.5) * CHUNK;
  const near = (it: Item) => it.b?.k === "momos" || Math.hypot((it.base[0] + it.base[2]) / 2 - ccx, it.base[3] - ccy) < DETAIL;
  const signs = useMemo(
    () => pickSigns(town, visible.filter((it) => it.b).map((it) => ({ b: it.b as Town["bldgs"][number], bi: it.bi ?? 0 })), { close, tapped, cx: ccx, cy: ccy, near: DETAIL }),
    [town, visible, close, tapped, ccx, ccy],
  );
  useEffect(() => {
    if (tapped < 0) return;
    const id = setTimeout(() => setTapped(-1), 3000);
    return () => clearTimeout(id);
  }, [tapped]);
  /** 끌지 않고 톡 누르면 그 건물 이름을 3초 보여 줌 */
  const tap = (e: React.MouseEvent) => {
    if (interior || Math.hypot(e.clientX - downAt.current.x, e.clientY - downAt.current.y) > 8) return;
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const hit = bldgAt(town, (e.clientX - r.left) / zoom + camAt.current.x, (e.clientY - r.top) / zoom + camAt.current.y);
    if (hit >= 0 && (town.bldgs[hit].s || town.bldgs[hit].n)) setTapped(hit);
  };
  const draw = (it: Item) =>
    it.b ? (
      interior ? <FurnArt key={it.i} f={interior[it.bi ?? 0]} /> : <BldgFront key={it.i} b={it.b} upm={town.upm} detail={near(it)} sign={signs.has(it.bi ?? 0)} place={town.id} />
    ) : (
      <g key={it.i} className={it.o?.t === "tree" ? "ink-soft" : "ink-mid"}>
        <Thing o={it.o as Obj} />
      </g>
    );

  return (
    <section ref={box} className="relative min-h-96 flex-1 touch-none select-none overflow-hidden rounded-card bg-raised" aria-label="산책 지도. 화면을 누른 채 끌면 그쪽으로 걸어요" {...handlers} onPointerDownCapture={(e) => (downAt.current = { x: e.clientX, y: e.clientY })} onClick={tap}>
      <div ref={cam} className="pointer-events-none absolute top-0 left-0 origin-top-left will-change-transform" style={{ width: town.w, height: town.h }}>
        <svg {...layer} className="absolute inset-0" aria-hidden>
          {interior ? <RoomShell /> : <TownGround town={town} />}
          {visible.slice(0, split).map(draw)}
        </svg>
        <div ref={hero} className="absolute top-0 left-0 w-20">
          {/* 발 바로 밑 작은 타원 그림자(발 = 위치 기준점, 그림 아래 5%) */}
          <div className={`idle-shadow ${motion} absolute top-18 left-5 h-2 w-10 rounded-full bg-text/20`} />
          <div className="relative z-10 transition-transform duration-300 ease-out" style={{ transform: `rotate(${lean}deg)` }}>
            <div className={`idle ${motion}`}>
              <Mascot look={look} back={back} className="size-20" />
            </div>
          </div>
        </div>
        <svg {...layer} className="absolute inset-0" aria-hidden>
          {visible.slice(split).map(draw)}
          <Labels labels={[...town.labels.map((l) => ({ x: l.x, y: l.y, text: l.t })), ...(town.marks ?? []).filter((m) => !m.st && (m.r === 1 || close)).map((m) => ({ x: m.x, y: m.y, text: m.t }))]} />
          {(town.marks ?? []).filter((m) => m.st).map((m) => <Station key={m.t} x={m.x} y={m.y} name={m.t} />)}
        </svg>
        {/* 건물 뒤로 가도 어디 있는지 보이게 흐린 그림자 캐릭터를 맨 위에 한 번 더 */}
        <div ref={ghost} className="absolute top-0 left-0 w-20 opacity-35" aria-hidden>
          <div className={`idle ${motion}`} style={{ transform: `rotate(${lean}deg)` }}>
            <Mascot look={look} back={back} className="size-20" />
          </div>
        </div>
      </div>
      <StickRing stick={stick} />
      {!interior && (
        <button type="button" className="absolute right-3 bottom-16 flex size-11 items-center justify-center rounded-full bg-surface/80 text-sub" aria-label={close ? "기본 보기" : "확대"} aria-pressed={close} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => (e.stopPropagation(), setClose(!close))}>
          <Icon name={close ? "zoomOut" : "zoomIn"} className="size-5" />
        </button>
      )}
      {!interior && <TownMiniMap town={town} dot={dot} />}
      {children}
    </section>
  );
}

/** 역(실제 철도 자료에 있는 역만): 선로 위 작은 동그라미 표시 + 이름 */
function Station({ x, y, name }: { x: number; y: number; name: string }) {
  const w = name.length * 20 + 30;
  return (
    <g>
      <circle cx={x} cy={y} r={14} fill="var(--porcelain)" stroke="var(--navy)" strokeWidth={5} />
      <rect x={x - w / 2} y={y + 20} width={w} height={34} rx={17} fill="var(--navy)" />
      <text x={x} y={y + 43} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--porcelain)">
        {name}
      </text>
    </g>
  );
}
