"use client";

import { useState } from "react";
import { encodeShare, shareText } from "@/lib/share";
import type { Session } from "@/lib/types";
import Icon from "./Icon";
import { primaryBtn, secondaryBtn } from "./ui";

export default function ShareButtons({ session, author }: { session: Session; author: string }) {
  const [msg, setMsg] = useState("");

  const payload = { author, session };
  const link = () => `${location.origin}/share#${encodeShare(payload)}`;
  const flash = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(""), 2000);
  };
  /** 클립보드는 https가 아니거나 권한이 없으면 실패한다 */
  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flash(done);
    } catch {
      flash("복사하지 못했어요. 길게 눌러 직접 복사해 주세요");
    }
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
    await copy(`${text}\n\n${link()}`, "요약과 링크를 복사했어요");
  };

  const copyLink = async () => {
    await copy(link(), "링크를 복사했어요");
  };

  const copyText = async () => {
    await copy(shareText(payload), "요약을 복사했어요");
  };

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={share} className={primaryBtn}>
        <Icon name="share" /> 팀에 공유하기
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={copyLink} className={secondaryBtn}>
          링크 복사
        </button>
        <button type="button" onClick={copyText} className={secondaryBtn}>
          요약 복사
        </button>
      </div>
      <p className="min-h-5 text-center text-cap text-accent" aria-live="polite">
        {msg}
      </p>
      <p className="text-cap text-sub">링크를 연 팀원은 답안지·원두·복기 노트를 보고 자기 기록으로 저장할 수 있어요.</p>
    </div>
  );
}
