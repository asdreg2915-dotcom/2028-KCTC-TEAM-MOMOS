"use client";

import { useEffect } from "react";

/**
 * 세로 전용: 휴대폰을 가로로 돌리면 앱 대신 '세로로 돌려 주세요' 한 장만 보인다 (globals.css .portrait-only).
 * 화면 방향을 잠글 수 있는 곳(안드로이드 홈 화면 앱 등)은 세로로 잠근다. 아이폰은 잠금을 막아 두어 이 화면으로 대신한다.
 */
export default function PortraitOnly() {
  useEffect(() => {
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    o?.lock?.("portrait").catch(() => {});
  }, []);
  return (
    <div className="portrait-only fixed inset-0 flex-col items-center justify-center gap-4 bg-bg px-8 text-center" role="alert">
      <svg viewBox="0 0 48 48" className="size-16 text-text" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="8" y="8" width="18" height="32" rx="4" />
        <path d="M15 35h4" />
        <path d="M32 12a12 12 0 0 1 6 18" />
        <path d="M34 29l4 1 1-4" />
      </svg>
      <p className="text-lead font-bold">세로로 돌려 주세요</p>
      <p className="text-body text-sub">이 앱은 세로 화면에서만 써요.</p>
    </div>
  );
}
