"use client";

import { useEffect, useState } from "react";
import ProfileGate from "./ProfileGate";

/**
 * 앱을 처음 열 때 한 번: 화면 가운데에 MOMOS COFFEE(주인공, 크게) → "ROAD TO" → KCTC 2028(작게)이
 * 차례로 올라왔다가 화면째 사라진다. 브랜드 + 대회 관례대로 위아래 위계를 두고, 콜라보(×)로 읽히지 않게 한다.
 * 홈("/")으로 열었으면 이어서 프로필 고르기·만들기 화면(ProfileGate)이 나온다.
 * 같은 탭에서 새로고침하면 둘 다 다시 나오지 않는다(sessionStorage). 누르면 바로 건너뛴다.
 * 로고는 투명 PNG 마스크라 글자색(text 토큰)을 따른다. KCTC 로고는 연도만 2028로 바꾼 팀 내부용.
 */
const KEY = "kctc-momos:splash";
const SHOW_MS = 2300;

export default function Splash() {
  const [step, setStep] = useState<"logo" | "gate" | "done">("logo");

  useEffect(() => {
    const seen = document.documentElement.dataset.splash === "off";
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    // 홈으로 열었을 때만 프로필 고르기 (공유 링크 등은 바로 본문)
    const next = seen || location.pathname !== "/" ? "done" : "gate";
    const t = setTimeout(() => setStep(next), seen ? 0 : SHOW_MS);
    return () => clearTimeout(t);
    // 첫 마운트 때 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (step === "gate") return <ProfileGate onDone={() => setStep("done")} />;
  if (step === "done") return null;
  return (
    <div className="splash fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-bg" aria-hidden onPointerDown={() => setStep(location.pathname === "/" ? "gate" : "done")}>
      <Logo src="/brand/momos-coffee.png" ratio={2168 / 764} className="splash-in h-16" />
      <p className="splash-in splash-mid flex items-center gap-3 text-cap font-semibold tracking-widest text-sub">
        <i className="splash-line block h-px w-6 bg-line" />
        ROAD TO
        <i className="splash-line block h-px w-6 bg-line" />
      </p>
      <Logo src="/brand/kctc-2028.png" ratio={904 / 266} className="splash-in splash-late h-10" />
    </div>
  );
}

export function Logo({ src, ratio, className }: { src: string; ratio: number; className: string }) {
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
