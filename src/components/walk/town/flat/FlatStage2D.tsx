"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import type { Look } from "@/lib/shelf/look.ts";
import { findPath } from "@/lib/walk/stroll";
import { bbox, startOf, type Town, townStep } from "@/lib/walk/town";
import { StickRing, useStick } from "../../useStick";
import { type bbox4, MapButton, ZoomPair } from "../stage2dParts";
import TalkBox from "../../live/TalkBox";
import { type Cup, useChatter } from "../../live/useChatter";
import type { Walker } from "@/lib/walk/live";
import { pathDir } from "../strollMove";
import { TownMiniMap } from "../TownGround";
import { type Ride, RIDE_SPEED } from "@/lib/walk/ride";
import type { Win } from "./Flora";
import { type Bench, benchBy, benchesOf, seatOf } from "./benches";
import FlatScene from "./FlatScene";
import { mergePointers, usePinch } from "./usePinch";
import { bucketOf, type Cam, charPx, clampZ, FAR, followCam, heroAt, rankOf, tagAt, TALK_PX, TALK_Z, Z0 } from "./flatCam";

/** 탭한 길을 걸을 때 걷기 빠르기에 곱하는 값(여유 있게) · 수다 떨 때 옆에 서는 간격 */
const [PACE, BESIDE] = [0.75, 92];
type After = { sit: true } | { talk: string } | null;

type Props = { town: Town; meId: string; cup: Cup; onSit: (sit: boolean) => void; look: Look; name: string; level: number; ride: Ride; door?: { box: bbox4; near: number }; onNear?: (near: boolean) => void; onMeters: (m: number) => void; pins?: ReactNode; onHero?: (x: number, y: number) => void; children?: ReactNode };

/**
 * 산책 2D 지도(town.style = "flat"): 지도와 캐릭터 크기를 따로 계산 — 핀치 · −/+ 로 지도만 확대 · 축소하고
 * 캐릭터는 화면에서 거의 같은 크기(발끝이 지도 위치, 확대 · 축소해도 발 자리는 그대로). 한 손가락은 예전 그대로(끌면 걷기, 톡 누르면 그곳까지 걷기),
 * 두 손가락이 닿으면 걷기 입력은 멈춤. 카메라는 늦게 따라오며 걷는 쪽을 조금 앞서 보여 줌.
 * 그림은 삐뚤한 직선 · 매트한 단색(wonk.ts). 같은 동네 팀원이 보이고(live/), 벤치에 앉으면 혼잣말, 팀원을 두 번 누르면 줌인 수다.
 */
export default function FlatStage2D({ town, meId, cup, onSit, look, name, level, ride, door, onNear, onMeters, pins, onHero, children }: Props) {
  const start = useMemo(() => startOf(town), [town]);
  const box = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const boxes = useMemo(() => town.bldgs.map((b) => bbox(b.p)), [town]);
  const roomy = town.w > 3200; // 넓은 지도만 멀리 볼 때 간단히 그림
  const dot = useRef<SVGCircleElement>(null);
  const pos = useRef(start);
  const view = useRef<Cam>({ x: 0, y: 0, z: Z0, lx: 0, ly: 0, init: false });
  const zoomTo = useRef(Z0);
  const path = useRef<[number, number][]>([]);
  const after = useRef<After>(null);
  const size = useRef({ hs: 1, z: Z0, boost: 0 });
  const pub = useRef<Walker | null>({ id: meId, name, level, look, x: start.x, y: start.y, back: true, ride, sit: false, say: null, talk: null });
  const sitRef = useRef(false);
  const downAt = useRef({ x: 0, y: 0, ok: true });
  const splitRef = useRef<number[]>([]);
  const { read, stick, handlers } = useStick();
  const pinch = usePinch((f) => (zoomTo.current = clampZ(zoomTo.current * f)));
  const [heroY, setHeroY] = useState(start.y);
  const [moving, setMoving] = useState(false);
  const [back, setBack] = useState(true);
  const [[lean, setLean], [face, setFace]] = [useState(0), useState(1)];
  const [[far, setFar], [zq, setZq]] = [useState(false), useState(Z0)];
  const [dest, setDest] = useState<[number, number] | null>(null);
  const [[sit, setSit], [benchNear, setBenchNear]] = [useState(false), useState(false)];
  const [win, setWin] = useState<Win>({ x0: start.x - 900, y0: start.y - 900, x1: start.x + 900, y1: start.y + 900 });
  const [sc, setSc] = useState(bucketOf(Z0));
  const scRef = useRef(sc);
  const chat = useChatter(town.id, pub, sit, cup);
  const live = useRef({ ride, onMeters, onNear, door, talkTo: chat.talk?.to ?? null, startTalk: chat.start, endTalk: chat.end });
  const benches = useMemo(() => benchesOf(town), [town]);
  const seatAt = useRef<Bench | null>(null);
  useEffect(() => {
    live.current = { ride, onMeters, onNear, door, talkTo: chat.talk?.to ?? null, startTalk: chat.start, endTalk: chat.end };
    sitRef.current = sit;
    if (pub.current) Object.assign(pub.current, { id: meId, name, level, look, ride, sit, back: chat.talk || sit ? false : back, say: chat.say, talk: chat.talk });
  });
  useEffect(() => onSit(sit), [sit, onSit]);
  const halt = () => {
    path.current = [];
    after.current = null;
    setDest(null);
  };
  const sitDown = () => {
    const q = benchBy(benches, pos.current.x, pos.current.y);
    if (!q) return;
    pos.current = seatOf(q, chat.spots.current.values());
    seatAt.current = q;
    halt();
    setSit((sitRef.current = true));
  };
  const arrived = () => {
    const a = after.current;
    halt();
    if (a && "sit" in a) sitDown();
    else if (a) live.current.startTalk(a.talk);
  };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let dist = 0;
    let stuck = 0;
    if (hero.current) hero.current.style.transformOrigin = "40px 76px";
    if (ghost.current) Object.assign(ghost.current.style, { transformOrigin: "40px 76px", display: "none" });
    const seen = { y: -1, moving: false, back: true, lean: 0, m: 0, near: false, bench: false, far: false, ghost: false, face: 1, zq: Z0, win: "", mt: 0, k: -1, sp: [] as number[] };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let { x: ix, y: iy } = pinch.active.current ? { x: 0, y: 0 } : read();
      let mag = Math.min(1, Math.hypot(ix, iy));
      let pace = Math.max(0.45, mag);
      const p = pos.current;
      if (mag > 0.15) {
        if (path.current.length) halt();
        if (sitRef.current) setSit((sitRef.current = false));
        if (live.current.talkTo) live.current.endTalk();
      } else if (path.current.length && !sitRef.current) {
        const d = pathDir(path.current, p.x, p.y);
        if (d) [ix, iy, mag, pace] = [d[0], d[1], 1, live.current.ride === "walk" ? PACE : 1];
        else arrived();
      }
      let [vx, vy] = [0, 0];
      let moved = 0;
      if (mag > 0.15 && !sitRef.current) {
        const sp = RIDE_SPEED[live.current.ride] * pace * dt;
        const n = townStep(town, p, (ix / mag) * sp, (iy / mag) * sp);
        moved = Math.hypot(n.x - p.x, n.y - p.y);
        [vx, vy] = [n.x - p.x, n.y - p.y];
        pos.current = n;
        dist += moved;
        stuck = path.current.length && moved < sp * 0.2 ? stuck + 1 : 0;
        if (stuck > 20) {
          halt();
          stuck = 0;
        }
        const isBack = iy < 0 && Math.abs(iy) > Math.abs(ix) * 0.5;
        if (isBack !== seen.back) setBack((seen.back = isBack));
        const l = ix > 0.3 ? 8 : ix < -0.3 ? -8 : 0;
        if (l !== seen.lean) setLean((seen.lean = l));
        const f = ix > 0.2 ? 1 : ix < -0.2 ? -1 : seen.face;
        if (f !== seen.face) setFace((seen.face = f));
      } else if (seen.lean) setLean((seen.lean = 0));
      const mate = live.current.talkTo ? chat.spots.current.get(live.current.talkTo) : undefined;
      if ((sitRef.current || mate) && seen.back) setBack((seen.back = false));
      if (moved > 0.01 !== seen.moving) setMoving((seen.moving = moved > 0.01));
      const { x, y } = pos.current;
      const c = view.current;
      const el = box.current;
      const [W, H] = [el?.clientWidth ?? 390, el?.clientHeight ?? 600];
      zoomTo.current = Math.max(zoomTo.current, Math.max(W / town.w, H / town.h) * 1.02);
      followCam(c, { town, x, y, vx, vy, dt, W, H, zoomTo: mate ? TALK_Z : zoomTo.current, sitLook: mate ? [mate.x, mate.y] : sitRef.current ? (seatAt.current?.look ?? null) : null });
      const z = c.z;
      // 축소 깨짐 막기: 지도 층은 늘 '배율 칸'(sc, 2의 거듭제곱) 크기로만 그리고 나머지 배율만 transform 으로 →
      // 한 번에 그리는 층이 화면 몇 배를 넘지 않음(iOS 사파리가 아주 큰 층을 축소하면 타일이 비거나 뭉개짐)
      const b = bucketOf(z);
      if (b !== scRef.current && Math.abs(Math.log2(z / scRef.current)) > 0.6) setSc((scRef.current = b));
      const s0 = scRef.current;
      if (cam.current) {
        cam.current.style.transform = `scale(${z / s0}) translate3d(${-c.x * s0}px, ${-c.y * s0}px, 0)`;
        cam.current.style.setProperty("--ls", String(1 / z));
      }
      // 수다 장면이면 캐릭터를 크게(부드럽게 커지고 줄어듦)
      const boost = (size.current.boost += ((mate ? 1 : 0) - size.current.boost) * (1 - Math.exp(-dt * 7)));
      const hs = (charPx(z) + (TALK_PX - charPx(z)) * boost) / (80 * z);
      Object.assign(size.current, { hs, z });
      if (pub.current) [pub.current.x, pub.current.y] = [x, y];
      const at = heroAt(x, y, hs);
      if (hero.current) hero.current.style.transform = at;
      if (ghost.current) ghost.current.style.transform = at;
      if (tag.current) tag.current.style.transform = tagAt(x, y, hs, z);
      // 그릴 나무 · 장식 범위: 카메라가 400단위 칸을 넘거나 배율이 바뀔 때만 다시
      const wk = `${Math.floor(c.x / 400)},${Math.floor(c.y / 400)},${Math.round(Math.log(z) * 4)}`;
      if (wk !== seen.win) setWin(((seen.win = wk), { x0: c.x - 500, y0: c.y - 400, x1: c.x + W / z + 500, y1: c.y + H / z + 600 }));
      // 건물 뒤로 들어갔을 때만 흐린 캐릭터를 위에 한 번 더(평소엔 하나만)
      const hidden = boxes.some(([x0, , x1, base]) => x > x0 - 10 && x < x1 + 10 && y < base && y > base - 260);
      if (hidden !== seen.ghost && ghost.current) ghost.current.style.display = (seen.ghost = hidden) ? "" : "none";
      dot.current?.setAttribute("cx", String(x));
      dot.current?.setAttribute("cy", String(y));
      // 앞뒤 나누기는 캐릭터가 물건(건물 · 나무 · 소품)의 발 줄을 넘을 때만 다시 그림(매 프레임 다시 그리면 폰에서 버벅임)
      const sp = splitRef.current;
      const k = rankOf(sp, y);
      if (k !== seen.k || sp !== seen.sp) [seen.k, seen.sp] = [k, sp, setHeroY(Math.round(y))];
      if (roomy && z < FAR !== seen.far) setFar((seen.far = z < FAR));
      if (Math.abs(Math.log(z / seen.zq)) > 0.12) setZq((seen.zq = z));
      const d = live.current.door;
      const near = !!d && x > d.box[0] - d.near && x < d.box[2] + d.near && y > d.box[1] - d.near && y < d.box[3] + d.near;
      if (near !== seen.near) live.current.onNear?.((seen.near = near));
      const bn = !!benchBy(benches, x, y);
      if (bn !== seen.bench) setBenchNear((seen.bench = bn));
      const m = Math.floor(dist / town.upm);
      // 이동 거리는 0.3초마다만 알림(위 화면 전체가 다시 그려지지 않게)
      if (m !== seen.m && now - seen.mt > 300) [seen.mt] = [now, live.current.onMeters((seen.m = m))];
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- halt · sitDown · chat.spots · pinch 는 ref 만 씀
  }, [town, read, boxes, roomy]);
  /** 톡 누르면 그곳까지 걸어감(건물을 누르면 그 앞까지, 벤치를 누르면 가서 앉음). 핀치 직후 · 위 알약 · 버튼(자식)에서 올라온 클릭은 무시 */
  const tap = (e: React.MouseEvent) => {
    if (e.target !== e.currentTarget || !downAt.current.ok || Math.hypot(e.clientX - downAt.current.x, e.clientY - downAt.current.y) > 8) return;
    const r = box.current?.getBoundingClientRect();
    if (!r || chat.talk) return;
    const c = view.current;
    const [wx, wy] = [(e.clientX - r.left) / c.z + c.x, (e.clientY - r.top) / c.z + c.y];
    const hp = charPx(c.z) / c.z;
    const on = (x: number, y: number) => Math.abs(wx - x) < hp * 0.6 && wy > y - hp * 1.1 && wy < y + 10 / c.z;
    // 팀원을 누르면 인사, 한 번 더 누르면 곁으로 가서 수다
    const [who, spot] = [...chat.spots.current].find(([, o]) => on(o.x, o.y)) ?? [];
    if (who && spot) {
      if (chat.picked !== who) return chat.setPicked(who);
      if (Math.hypot(spot.x - pos.current.x, spot.y - pos.current.y) < 150) return chat.start(who);
      return walkTo({ x: spot.x + (pos.current.x < spot.x ? -BESIDE : BESIDE), y: spot.y + 2 }, { talk: who });
    }
    // 내 캐릭터를 누르면 이동수단 고르기(화면에서 캐릭터 그림 크기만큼)
    if (on(pos.current.x, pos.current.y)) return onHero?.(pos.current.x, pos.current.y);
    const q = benchBy(benches, wx, wy + 24);
    walkTo(q ? { x: q.x, y: q.y + 14 } : { x: wx, y: wy }, q ? { sit: true } : null);
  };
  const walkTo = (goal: { x: number; y: number }, then: After) => {
    const way = findPath(town, pos.current, goal);
    if (!way.length) return;
    if (sitRef.current) setSit((sitRef.current = false));
    path.current = way;
    after.current = then;
    setDest(way[way.length - 1]);
  };
  const ev = mergePointers(pinch, handlers, downAt);
  const zoomBy = (f: number) => (zoomTo.current = clampZ(zoomTo.current * f));
  const buddy = chat.others.find((o) => o.id === chat.talk?.to);

  return (
    <section ref={box} className="relative min-h-96 flex-1 touch-none select-none overflow-hidden rounded-card bg-raised" aria-label="산책 지도. 가고 싶은 곳을 누르면 그곳까지 걸어가요. 누른 채 끌어도 걷고, 두 손가락으로 확대 · 축소해요" {...ev} onClick={tap}>
      <FlatScene cam={cam} hero={hero} ghost={ghost} tag={tag} splitRef={splitRef} town={town} boxes={boxes} win={win} far={far} sc={sc} zq={zq} heroY={heroY} dest={dest} me={{ id: meId, name, level, look, say: chat.say }} pose={{ ride, moving, back, lean, face, sit }} crowd={{ spots: chat.spots, size, boxes }} chat={chat} pins={pins} />
      <StickRing stick={stick} />
      {(benchNear || sit) && !chat.talk && (
        <MapButton className="bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-surface/90 px-5 text-body font-bold" onTap={() => (sit ? setSit((sitRef.current = false)) : sitDown())}>
          {sit ? "일어나기" : "잠깐 앉기"}
        </MapButton>
      )}
      {chat.talk && buddy ? (
        <TalkBox talk={chat.talk} me={name} other={buddy.name} onNext={chat.next} onEnd={chat.end} />
      ) : (
        <>
          <ZoomPair onZoom={zoomBy} />
          <TownMiniMap town={town} dot={dot} />
        </>
      )}
      {children}
    </section>
  );
}
