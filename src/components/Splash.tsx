"use client";

import { useEffect, useState } from "react";

/**
 * 앱을 처음 열 때 한 번: 화면 가운데에 MOMOS COFFEE → 선 → KCTC 2028 로고가 차례로 올라왔다가
 * 화면째 사라지며 기록 화면이 드러난다. 같은 탭에서 새로고침하면 다시 보이지 않는다(sessionStorage).
 * 누르면 바로 건너뛴다. 움직임 줄이기 설정이면 애니메이션 없이 잠깐 보였다 사라진다 (globals.css .splash).
 * 로고는 투명 PNG 마스크라 글자색(text 토큰)을 따른다. KCTC 로고는 연도만 2028로 바꾼 팀 내부용.
 */
const KEY = "kctc-momos:splash";
const SHOW_MS = 2300;

export default function Splash() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const seen = document.documentElement.dataset.splash === "off";
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    const t = setTimeout(() => setGone(true), seen ? 0 : SHOW_MS);
    return () => clearTimeout(t);
  }, []);

  if (gone) return null;
  return (
    <div className="splash fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-bg" aria-hidden onPointerDown={() => setGone(true)}>
      <Logo src="/brand/momos-coffee.png" ratio={2168 / 764} className="splash-in h-16" />
      <i className="splash-line block h-px w-24 bg-line" />
      <Logo src="/brand/kctc-2028.png" ratio={904 / 266} className="splash-in splash-late h-14" />
    </div>
  );
}

function Logo({ src, ratio, className }: { src: string; ratio: number; className: string }) {
  return (
    <span
      className={`block bg-text ${className}`}
      style={{
        aspectRatio: ratio,
        maskImage: `url(${src})`,
        WebkitMaskImage: `url(${src})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}

/** 첫 그림 전에 실행: 이번 탭에서 이미 봤으면 스플래시를 숨긴다 (새로고침 깜빡임 방지) */
export const splashGate = `try{if(sessionStorage.getItem("${KEY}"))document.documentElement.dataset.splash="off"}catch(e){}`;
