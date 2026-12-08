"use client";

import Link from "next/link";
import { useEffect } from "react";
import TopBar from "@/components/TopBar";
import { card, primaryBtn, shellPlain } from "@/components/ui";

/** 예상 못 한 오류 (깨진 기록 등): 앱 전체가 멈추지 않고 이 화면에서 다시 시도·홈으로 */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={shellPlain}>
      <TopBar back="/" title="문제가 생겼어요" />
      <section className={card}>
        <p className="text-body text-sub">이 화면을 그리다 오류가 났어요. 기록은 기기에 그대로 있어요.</p>
        <button type="button" onClick={() => retry()} className={primaryBtn}>
          다시 시도
        </button>
        <Link href="/" className="flex min-h-11 items-center justify-center text-body font-semibold text-accent">
          홈으로
        </Link>
      </section>
    </main>
  );
}
