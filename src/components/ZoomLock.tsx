"use client";

import { useEffect } from "react";

/**
 * 화면 고정: iOS Safari 는 viewport 의 user-scalable=no 를 무시하고 두 손가락 확대를 허용한다.
 * 두 손가락 제스처를 막는다. 두 번 탭 확대는 globals.css 의 touch-action: manipulation (빠른 연속 탭은 그대로 눌림).
 */
export default function ZoomLock() {
  useEffect(() => {
    const stop = (e: Event) => e.preventDefault();
    const pinch = (e: TouchEvent) => e.touches.length > 1 && e.preventDefault();
    document.addEventListener("gesturestart", stop);
    document.addEventListener("gesturechange", stop);
    document.addEventListener("touchmove", pinch, { passive: false });
    return () => {
      document.removeEventListener("gesturestart", stop);
      document.removeEventListener("gesturechange", stop);
      document.removeEventListener("touchmove", pinch);
    };
  }, []);
  return null;
}
