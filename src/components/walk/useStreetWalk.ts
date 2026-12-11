"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { findPlace, type Kakao, type KRoadview, loadKakao, nearestPano } from "@/lib/walk/kakao";
import { ahead, PACE, type Pace, STRIDES, type WalkPlace } from "@/lib/walk/places";

export type WalkStatus = "loading" | "ready" | "none" | "nokey" | "error";

/**
 * 카카오 로드뷰를 el 에 띄우고, 걷기 · 달리기면 일정 간격으로 한 걸음씩 나아간다.
 * 카카오 로드뷰는 '옆 칸 길' 목록을 주지 않으므로, 지금 보는 방향으로 12 · 22 · 35m 앞을 차례로 찍어
 * 그 근처의 다른 로드뷰가 있으면 그리로 넘어간다. 손가락으로 화면을 돌리면 그쪽으로, 길이 끝나면 뒤돌기.
 */
/** on = 로드뷰 화면일 때만 카카오를 부름(그림 지도 땐 아무것도 안 함). 다시 켜면 새 상자에 새로 띄움 */
export function useStreetWalk(el: React.RefObject<HTMLDivElement | null>, place: WalkPlace, pace: Pace, on = true) {
  const [status, setStatus] = useState<WalkStatus>("loading");
  const [steps, setSteps] = useState(0);
  const [hops, setHops] = useState(0); // 칸을 넘은 횟수: 카메라 '앞으로' 연출을 칸마다 다시 시작
  const [detail, setDetail] = useState(""); // 안 될 때 원인을 짚는 한 줄 (열쇠 · 도메인 · 위치)
  const rv = useRef<KRoadview | null>(null);
  const kk = useRef<Kakao | null>(null);
  const pan = useRef(0); // 넘어간 뒤에도 보던 방향 그대로

  // 장소가 바뀌면 그 근처 로드뷰를 새로 찾는다
  useEffect(() => {
    rv.current = null;
    if (!on) return;
    let off = false;
    setStatus("loading");
    setSteps(0);
    setDetail("");
    (async () => {
      let k: Kakao;
      try {
        k = await loadKakao();
      } catch (e) {
        const why = (e as Error).message;
        if (off) return;
        setStatus(why === "no-key" ? "nokey" : "error");
        setDetail(
          why.startsWith("load")
            ? `카카오 SDK 요청이 거절됐어요 → ① 카카오맵 사용 설정 ON ② JavaScript 키(REST 키 아님)인지 ③ JavaScript SDK 도메인 확인${why.length > 5 ? ` · 카카오 답: ${why.slice(5)}` : ""}`
            : why === "empty"
              ? "SDK는 왔는데 지도가 비어 있어요 → 카카오맵 사용 설정(ON) 확인"
              : why === "timeout"
                ? "12초 동안 응답이 없어요 → 인터넷 · 도메인 등록 확인"
                : "",
        );
        return;
      }
      kk.current = k;
      const at = await findPlace(k, place);
      const id = await nearestPano(k, at, place.radius);
      if (off || !el.current) return;
      if (id === null) {
        setStatus("none");
        setDetail(`찾은 위치 ${at.getLat().toFixed(4)}, ${at.getLng().toFixed(4)} · 반경 ${place.radius}m 안에 로드뷰 없음`);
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
  }, [el, place, on]);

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
            setHops((h) => h + 1);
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

  /** 몸 돌리기(도): 화면을 옆으로 끌거나 ◀ ▶ 버튼 */
  const turn = useCallback((deg: number) => {
    const r = rv.current;
    if (!r) return;
    const v = r.getViewpoint();
    pan.current = (((v.pan + deg) % 360) + 360) % 360;
    r.setViewpoint({ ...v, pan: pan.current, tilt: 0 });
  }, []);

  return { status, steps, hops, detail, turn };
}
