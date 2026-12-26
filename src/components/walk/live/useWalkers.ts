"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { headers, syncIdentity } from "@/lib/sync/client";
import type { Walker } from "@/lib/walk/live";

/** 소식 주고받는 간격: 누가 있으면 자주, 혼자면 드물게, 서버가 안 되면 쉬었다가 */
const [BUSY_MS, ALONE_MS, DOWN_MS] = [350, 1500, 6000];
/** 지금 그리는 자리(목표 = 마지막으로 받은 자리로 부드럽게 다가감) */
export type Spot = { x: number; y: number; moving: boolean };

/**
 * 같은 장소를 걷는 팀원: 내 자리(pub, 매 프레임 바뀌는 ref)를 보내고 다른 사람을 받음.
 * 화면이 꺼지면 쉬고, 나가면 바로 사라지게 알림. '팀 저장'을 끈 기기는 주고받지 않음.
 */
export function useWalkers(place: string, pub: RefObject<Walker | null>) {
  const [others, setOthers] = useState<Walker[]>([]);
  const spots = useRef(new Map<string, Spot>());
  useEffect(() => {
    if (syncIdentity().off) return;
    let timer: ReturnType<typeof setTimeout>;
    let live = true;
    let sig = "[]";
    const send = (body: object) => fetch("/api/walk/live", { method: "POST", headers: headers(), body: JSON.stringify(body), keepalive: true });
    const loop = async () => {
      let wait = ALONE_MS;
      if (document.visibilityState === "visible" && pub.current) {
        try {
          const r = await send({ place, me: { ...pub.current, x: Math.round(pub.current.x), y: Math.round(pub.current.y) } });
          if (!r.ok) throw new Error(String(r.status));
          const list = ((await r.json()) as { others: Walker[] }).others;
          if (!live) return;
          const now = JSON.stringify(list);
          if (now !== sig) setOthers(((sig = now), list));
          if (list.length) wait = BUSY_MS;
        } catch {
          wait = DOWN_MS;
          if (live && sig !== "[]") setOthers(((sig = "[]"), []));
        }
      }
      if (live) timer = setTimeout(loop, wait);
    };
    timer = setTimeout(loop, 200);
    const bye = () => pub.current && void send({ bye: pub.current.id }).catch(() => {});
    window.addEventListener("pagehide", bye);
    return () => {
      live = false;
      clearTimeout(timer);
      window.removeEventListener("pagehide", bye);
      bye();
    };
  }, [place, pub]);
  return { others, spots };
}
