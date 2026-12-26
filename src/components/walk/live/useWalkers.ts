"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { headers, syncIdentity } from "@/lib/sync/client";
import { type Heard, mergeHeard, type Walker } from "@/lib/walk/live";

/** 소식 주고받는 간격: 누가 있으면 자주, 혼자면 드물게, 서버가 거푸 안 되면 쉬었다가 */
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
    let fails = 0;
    const seen = new Map<string, { w: Walker; at: number }>();
    /** 합쳐서 바뀌었을 때만 다시 그림. 보이는 사람 수를 돌려줌 */
    const show = (list: Heard[]) => {
      const now = mergeHeard(seen, list, performance.now());
      const s = JSON.stringify(now);
      if (s !== sig) setOthers(((sig = s), now));
      return now.length;
    };
    const send = (body: object) => fetch("/api/walk/live", { method: "POST", headers: headers(), body: JSON.stringify(body), keepalive: true });
    const loop = async () => {
      let wait = ALONE_MS;
      if (document.visibilityState === "visible" && pub.current) {
        try {
          const r = await send({ place, me: { ...pub.current, x: Math.round(pub.current.x), y: Math.round(pub.current.y) } });
          if (!r.ok) throw new Error(String(r.status));
          const list = ((await r.json()) as { others: Heard[] }).others;
          if (!live) return;
          fails = 0;
          if (show(list)) wait = BUSY_MS;
        } catch {
          // 한 번 실패로 팀원을 지우지 않음
          wait = ++fails > 2 ? DOWN_MS : ALONE_MS;
          if (live) show([]);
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
