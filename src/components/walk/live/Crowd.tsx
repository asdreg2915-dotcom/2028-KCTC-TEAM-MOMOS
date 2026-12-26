"use client";

import { type RefObject, useEffect, useRef } from "react";
import { duoLine, SOLO } from "@/lib/walk/babble";
import type { Walker } from "@/lib/walk/live";
import { vehicleOf } from "@/lib/walk/ride";
import { Hero } from "../town/stage2dParts";
import { HeroTag } from "../town/flat/rpgHud";
import { heroAt, SEAT_LIFT, tagAt } from "../town/flat/flatCam";
import type { Spot } from "./useWalkers";

type Shared = { spots: RefObject<Map<string, Spot>>; size: RefObject<{ hs: number; z: number }>; boxes: number[][] };

/** 이 사람이 지금 하는 말: 내가 건 수다 → 남이 나에게 건 수다 → 혼잣말 */
export function lineOf(w: { id: string; name: string; say: number | null; talk: Walker["talk"] }, all: { id: string; name: string; talk: Walker["talk"] }[]): string | null {
  const name = (id: string) => all.find((o) => o.id === id)?.name ?? "";
  if (w.talk) {
    const l = duoLine(w.talk.script, w.talk.n, w.name, name(w.talk.to));
    return l?.by === "a" ? l.t : null;
  }
  const by = all.find((o) => o.talk?.to === w.id);
  if (by?.talk) {
    const l = duoLine(by.talk.script, by.talk.n, by.name, w.name);
    return l?.by === "b" ? l.t : null;
  }
  return w.say === null ? null : SOLO[w.say]?.t ?? null;
}

/** 다른 사람 하나: 받은 자리로 부드럽게 걸어옴. 건물 뒤에 있으면 흐리게 */
function Other({ w, line, picked, quiet, spots, size, boxes }: Shared & { w: Walker; line: string | null; picked: boolean; quiet: boolean }) {
  const hero = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const to = useRef(w);
  useEffect(() => {
    to.current = w;
  }, [w]);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const map = spots.current;
    const id = to.current.id;
    const at: Spot = { x: to.current.x, y: to.current.y, moving: false };
    map.set(id, at);
    if (hero.current) hero.current.style.transformOrigin = "40px 76px";
    const tick = (now: number) => {
      const k = 1 - Math.exp(-Math.min(0.05, (now - last) / 1000) * 5);
      last = now;
      const [dx, dy] = [to.current.x - at.x, to.current.y - at.y];
      const far = Math.hypot(dx, dy) > 1200;
      at.x += dx * (far ? 1 : k);
      at.y += dy * (far ? 1 : k);
      at.moving = Math.hypot(dx, dy) > 6;
      const { hs, z } = size.current;
      if (hero.current) {
        hero.current.style.transform = heroAt(at.x, at.y, hs);
        hero.current.dataset.moving = at.moving ? "1" : "";
        hero.current.style.opacity = boxes.some(([x0, , x1, base]) => at.x > x0 && at.x < x1 && at.y < base && at.y > base - 230) ? "0.35" : "";
      }
      if (tag.current) tag.current.style.transform = tagAt(at.x, at.y, hs, z);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      map.delete(id);
    };
  }, [spots, size, boxes]);
  const vk = w.sit ? null : vehicleOf(w.ride);
  return (
    <>
      <div className="walker">
        <Hero at={hero} look={w.look} back={w.back} lean={0} motion={w.sit ? "idle-wait" : line ? "idle-hop" : w.ride === "run" ? "walk-run" : "walk-step"} raise={w.sit ? SEAT_LIFT : 0} vehicle={vk ? { kind: vk, face: 1, spin: true } : null} />
      </div>
      <HeroTag at={tag} name={w.name} level={w.level} line={quiet ? null : line} hint={picked ? "한 번 더 누르면 수다" : undefined} />
    </>
  );
}

/** 같은 동네의 팀원들. meId 에게 건 말은 내 이름표가, 내가 건 수다는 대화 상자가 보여 줌(그동안 말풍선은 숨김) */
export default function Crowd({ others, me, picked, ...shared }: Shared & { others: Walker[]; me: { id: string; name: string; talk: Walker["talk"] }; picked: string | null }) {
  const all = [...others, me];
  return others.map((w) => <Other key={w.id} w={w} line={lineOf(w, all)} quiet={!!me.talk} picked={picked === w.id} {...shared} />);
}
