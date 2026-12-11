"use client";

import { useEffect, useRef, useState } from "react";
import { findPlace, type Kakao, type KRoadview, loadKakao, nearestPano } from "@/lib/walk/kakao";
import { ahead, PACE, type Pace, STRIDES, type WalkPlace } from "@/lib/walk/places";

export type WalkStatus = "loading" | "ready" | "none" | "nokey" | "error";

/**
 * 카카오 로드뷰를 el 에 띄우고, 걷기 · 달리기면 일정 간격으로 한 걸음씩 나아간다.
 * 카카오 로드뷰는 '옆 칸 길' 목록을 주지 않으므로, 지금 보는 방향으로 12 · 22 · 35m 앞을 차례로 찍어
 * 그 근처의 다른 로드뷰가 있으면 그리로 넘어간다. 손가락으로 화면을 돌리면 그쪽으로, 길이 끝나면 뒤돌기.
 */
export function useStreetWalk(el: React.RefObject<HTMLDivElement | null>, place: WalkPlace, pace: Pace) {
  const [status, setStatus] = useState<WalkStatus>("loading");
  const [steps, setSteps] = useState(0);
  const rv = useRef<KRoadview | null>(null);
  const kk = useRef<Kakao | null>(null);
  const pan = useRef(0); // 넘어간 뒤에도 보던 방향 그대로

  // 장소가 바뀌면 그 근처 로드뷰를 새로 찾는다
  useEffect(() => {
    let off = false;
    setStatus("loading");
    setSteps(0);
    (async () => {
      let k: Kakao;
      try {
        k = await loadKakao();
      } catch (e) {
        if (!off) setStatus((e as Error).message === "no-key" ? "nokey" : "error");
        return;
      }
      kk.current = k;
      const at = await findPlace(k, place);
      const id = await nearestPano(k, at, place.radius);
      if (off || !el.current) return;
      if (id === null) {
        setStatus("none");
        return;
      }
      if (!rv.current) {
        rv.current = new k.maps.Roadview(el.current);
        const r = rv.current;
        k.maps.event.addListener(r, "panoid_changed", () => r.setViewpoint({ ...r.getViewpoint(), pan: pan.current, tilt: 0 }));
        k.maps.event.addListener(r, "viewpoint_changed", () => (pan.current = r.getViewpoint().pan));
      }
      rv.current.setPanoId(id, at);
      setStatus("ready");
    })();
    return () => {
      off = true;
    };
  }, [el, place]);

  // 걷기 · 달리기: 한 걸음씩 (앞 걸음을 찾는 중이면 이번 박자는 건너뜀)
  useEffect(() => {
    if (pace === "stop" || status !== "ready") return;
    let busy = false;
    const id = window.setInterval(async () => {
      const r = rv.current;
      const k = kk.current;
      if (!r || !k || busy) return;
      busy = true;
      try {
        const here = r.getPosition();
        const now = r.getPanoId();
        const heading = r.getViewpoint().pan;
        pan.current = heading;
        for (const m of STRIDES) {
          const p = ahead(here.getLat(), here.getLng(), heading, m);
          const at = new k.maps.LatLng(p.lat, p.lng);
          const next = await nearestPano(k, at, 12);
          if (next !== null && next !== now) {
            r.setPanoId(next, at);
            setSteps((s) => s + m);
            return;
          }
        }
        // 앞에 길이 없으면 뒤로 돌아선다
        pan.current = (heading + 180) % 360;
        r.setViewpoint({ ...r.getViewpoint(), pan: pan.current, tilt: 0 });
      } finally {
        busy = false;
      }
    }, PACE[pace]);
    return () => window.clearInterval(id);
  }, [pace, status]);

  return { status, steps };
}
