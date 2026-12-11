"use client";

import { useEffect, useRef, useState } from "react";
import { loadMaps, locate, type Gm, type SvPano } from "@/lib/walk/gmaps";
import { nextLink, PACE, type Pace, type WalkPlace } from "@/lib/walk/places";

export type WalkStatus = "loading" | "ready" | "none" | "nokey" | "error";

/**
 * 거리뷰를 el 에 띄우고, 걷기 · 달리기면 일정 간격으로 '지금 보는 방향에 가장 가까운 길'로 한 칸씩 나아간다.
 * 손가락으로 화면을 돌리면 그쪽으로 걷는다. 길이 끝나면 뒤로 돌아선다.
 */
export function useStreetWalk(el: React.RefObject<HTMLDivElement | null>, place: WalkPlace, pace: Pace) {
  const [status, setStatus] = useState<WalkStatus>("loading");
  const [steps, setSteps] = useState(0);
  const pano = useRef<SvPano | null>(null);

  // 장소가 바뀌면 그 근처 거리뷰를 새로 찾는다
  useEffect(() => {
    let off = false;
    setStatus("loading");
    setSteps(0);
    (async () => {
      let g: Gm;
      try {
        g = await loadMaps();
      } catch (e) {
        if (!off) setStatus((e as Error).message === "no-key" ? "nokey" : "error");
        return;
      }
      const at = await locate(g, place.address, { lat: place.lat, lng: place.lng });
      const sv = g.maps;
      let found;
      try {
        found = await new sv.StreetViewService().getPanorama({
          location: at,
          radius: place.radius,
          preference: sv.StreetViewPreference.NEAREST,
          sources: [place.inside ? sv.StreetViewSource.DEFAULT : sv.StreetViewSource.OUTDOOR],
        });
      } catch {
        if (!off) setStatus("none");
        return;
      }
      if (off || !el.current) return;
      const heading = found.data.links?.[0]?.heading ?? 0;
      if (!pano.current) {
        pano.current = new sv.StreetViewPanorama(el.current, {
          pano: found.data.location.pano,
          pov: { heading, pitch: 0 },
          addressControl: false,
          fullscreenControl: false,
          motionTracking: false,
          motionTrackingControl: false,
          zoomControl: false,
          panControl: false,
          showRoadLabels: false,
          clickToGo: true,
          linksControl: true,
        });
      } else {
        pano.current.setPano(found.data.location.pano);
        pano.current.setPov({ heading, pitch: 0 });
      }
      setStatus("ready");
    })();
    return () => {
      off = true;
    };
  }, [el, place]);

  // 걷기 · 달리기: 한 칸씩
  useEffect(() => {
    if (pace === "stop" || status !== "ready") return;
    const id = window.setInterval(() => {
      const p = pano.current;
      if (!p) return;
      const links = p.getLinks() ?? [];
      const pov = p.getPov();
      const go = nextLink(links, pov.heading);
      if (!go) {
        p.setPov({ heading: (pov.heading + 180) % 360, pitch: 0 });
        return;
      }
      // 조금 벗어난 길이면 그쪽으로 몸을 돌리며 나아간다
      p.setPano(go.pano);
      p.setPov({ heading: go.heading, pitch: 0 });
      setSteps((s) => s + 1);
    }, PACE[pace]);
    return () => window.clearInterval(id);
  }, [pace, status]);

  return { status, steps };
}
