"use client";

import { useState } from "react";
import { encodeShare, shareText } from "@/lib/share";
import type { Session } from "@/lib/types";
import { primaryBtn } from "./ui";

export default function ShareButtons({ session, author }: { session: Session; author: string }) {
  const [msg, setMsg] = useState("");

  const payload = { author, session };
  const link = () => `${location.origin}/share#${encodeShare(payload)}`;
  const flash = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(""), 2000);
  };

  const share = async () => {
    const text = shareText(payload);
    if (navigator.share) {
      try {
        await navigator.share({ title: session.title || "트라이앵귤레이션", text, url: link() });
      } catch {
        /* 사용자가 취소 */
      }
      return;
    }
    await navigator.clipboard.writeText(`${text}\n\n${link()}`);
    flash("요약과 링크를 복사했어요");
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(link());
    flash("링크를 복사했어요");
  };

  const copyText = async () => {
    await navigator.clipboard.writeText(shareText(payload));
    flash("요약을 복사했어요");
  };

  const btn = "rounded-[18px] bg-tile-dark py-3.5 font-mono text-[13px] text-frame-ink active:opacity-80";

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={share} className={primaryBtn}>
        팀에 공유하기
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={copyLink} className={btn}>
          [↗] 링크 복사
        </button>
        <button type="button" onClick={copyText} className={btn}>
          [≡] 요약 복사
        </button>
      </div>
      <p className="h-4 text-center font-mono text-xs text-accent">{msg}</p>
      <p className="px-1 font-mono text-[11px] leading-relaxed text-frame-muted">
        링크를 연 팀원은 답안지·원두·복기 노트를 보고 자기 기록으로 저장할 수 있어요.
      </p>
    </div>
  );
}
