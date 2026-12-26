import { type ReactNode, type RefObject, useEffect, useMemo } from "react";
import type { Look } from "@/lib/shelf/look.ts";
import type { Talk, Walker } from "@/lib/walk/live";
import { type Ride, vehicleOf } from "@/lib/walk/ride";
import type { Town } from "@/lib/walk/town";
import Crowd, { lineOf } from "../../live/Crowd";
import type { Spot } from "../../live/useWalkers";
import { Hero } from "../stage2dParts";
import { DestRing } from "../StrollGround";
import { Flora, floraYs, type Win } from "./Flora";
import { SEAT_LIFT } from "./flatCam";
import { visibleBldgs } from "./Landmarks";
import { NameTags } from "./NameTags";
import { Bench } from "./Props";
import { RpgGround } from "./RpgGround";
import { HeroTag } from "./rpgHud";

type Box = RefObject<HTMLDivElement | null>;
type Props = {
  cam: Box;
  hero: Box;
  ghost: Box;
  tag: Box;
  /** 캐릭터 앞뒤를 가르는 발 줄들(움직임 고리가 읽음) */
  splitRef: RefObject<number[]>;
  town: Town;
  boxes: number[][];
  win: Win;
  far: boolean;
  sc: number;
  zq: number;
  heroY: number;
  dest: [number, number] | null;
  me: { id: string; name: string; level: number; look: Look; say: number | null };
  pose: { ride: Ride; moving: boolean; back: boolean; lean: number; face: number; sit: boolean };
  crowd: { spots: RefObject<Map<string, Spot>>; size: RefObject<{ hs: number; z: number }>; boxes: number[][] };
  chat: { others: Walker[]; talk: Talk | null; picked: string | null };
  pins?: ReactNode;
};

/**
 * 산책 2D 의 그림 층(움직임 · 입력은 FlatStage2D): 바닥 + 캐릭터 뒤 물건 → 캐릭터 · 팀원 → 캐릭터 앞 물건 → 이름표 · 말풍선 · 문.
 * 자리(transform)는 부모가 매 프레임 ref(cam · hero · ghost · tag)에 직접 넣고, 여기는 앞뒤 순서나 보이는 칸이 바뀔 때만 다시 그림
 */
export default function FlatScene({ cam, hero, ghost, tag, splitRef, town, boxes, win, far, sc, zq, heroY, dest, me, pose, crowd, chat, pins }: Props) {
  const { ride, moving, back, lean, face, sit } = pose;
  const { talk } = chat;
  const layer = { width: "100%", height: "100%", viewBox: `0 0 ${town.w} ${town.h}` };
  const over = { width: town.w, height: town.h, transform: `scale(${sc})` };
  const things = useMemo(() => {
    const q = town.stroll?.bench;
    return [...visibleBldgs(town, boxes, win, far), ...(q ? [{ y: q.y, el: <Bench key="bench" x={q.x} y={q.y} /> }] : [])];
  }, [town, boxes, win, far]);
  const splits = useMemo(() => floraYs(town, win, things), [things, town, win]);
  useEffect(() => {
    splitRef.current = splits;
  }, [splits, splitRef]);
  const flora = { town, win, far, heroY };
  const vk = vehicleOf(ride);
  const vehicle = vk && !sit ? { kind: vk, face, spin: moving } : null;
  const mine = { ...me, talk };
  const motion = moving && !sit ? (ride === "run" ? "walk-run" : "walk-step") : talk && talk.n % 2 === 0 ? "idle-hop" : "idle-wait";
  return (
    <div ref={cam} className="pointer-events-none absolute top-0 left-0 origin-top-left will-change-transform" style={{ width: town.w * sc, height: town.h * sc }}>
      <svg {...layer} className="soft-map absolute inset-0" aria-hidden>
        <RpgGround town={town} far={far} />
        {dest && <DestRing key={dest.join()} x={dest[0]} y={dest[1]} />}
        <Flora {...flora} side="behind" extra={things.filter((t) => t.y <= heroY)} />
      </svg>
      <div className="absolute top-0 left-0 origin-top-left" style={over}>
        <Hero at={hero} look={me.look} back={back} lean={lean} motion={motion} vehicle={vehicle} raise={sit ? SEAT_LIFT : 0} />
        <Crowd {...crowd} others={chat.others} me={mine} picked={chat.picked} />
      </div>
      <svg {...layer} className="soft-map absolute inset-0" aria-hidden>
        <Flora {...flora} side="ahead" extra={things.filter((t) => t.y > heroY)} />
      </svg>
      <div className="absolute top-0 left-0 origin-top-left" style={over}>
        <NameTags town={town} z={zq} />
        <Hero ghost at={ghost} look={me.look} back={back} lean={lean} motion="idle-wait" vehicle={vehicle} />
        <HeroTag at={tag} name={me.name} level={me.level} line={talk ? null : lineOf(mine, [...chat.others, mine])} />
        {pins}
      </div>
    </div>
  );
}
