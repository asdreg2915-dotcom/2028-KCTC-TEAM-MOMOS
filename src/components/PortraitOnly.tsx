"use client";

import { useEffect } from "react";

/**
 * 세로 고정: 휴대폰을 가로로 돌려도 화면은 휴대폰 기준 세로 그대로 (안내 문구 없이).
 * 방향을 잠글 수 있는 곳(안드로이드 홈 화면 앱 등)은 세로로 잠그고, 아이폰처럼 잠금을 막는 곳은
 * 돌린 각도만큼 앱(body)을 반대로 돌려 놓는다 — <html> 에 rot-90 / rot-270 (globals.css).
 */
const PHONE_LANDSCAPE = "(orientation: landscape) and (max-height: 540px) and (pointer: coarse)";

function angle() {
  const a = screen.orientation?.angle ?? (window as Window & { orientation?: number }).orientation ?? 0;
  return ((a % 360) + 360) % 360;
}

export default function PortraitOnly() {
  useEffect(() => {
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    o?.lock?.("portrait").catch(() => {});
    const mq = matchMedia(PHONE_LANDSCAPE);
    const root = document.documentElement;
    const apply = () => {
      const side = mq.matches ? (angle() === 270 ? "rot-270" : "rot-90") : null;
      root.classList.remove("rot-90", "rot-270");
      if (side) root.classList.add(side);
    };
    apply();
    mq.addEventListener("change", apply);
    window.addEventListener("orientationchange", apply);
    window.addEventListener("resize", apply);
    screen.orientation?.addEventListener?.("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      window.removeEventListener("orientationchange", apply);
      window.removeEventListener("resize", apply);
      screen.orientation?.removeEventListener?.("change", apply);
      root.classList.remove("rot-90", "rot-270");
    };
  }, []);
  return null;
}
