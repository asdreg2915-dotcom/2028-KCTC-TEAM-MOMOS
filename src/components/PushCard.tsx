"use client";

import { useEffect, useState } from "react";
import { disablePush, enablePush, pushStatus, type PushStatus } from "@/lib/push/client";
import { useSyncState } from "@/lib/sync/client";
import { cardBase, chip, secondaryBtn } from "./ui";

const TEXT: Record<PushStatus, string> = {
  on: "팀 일정이 올라오면 이 기기로 '참석할 수 있나요?' 알림이 와요.",
  off: "팀원이 팀 일정을 추가하면 알림으로 참석 여부를 물어봐요.",
  denied: "알림이 차단돼 있어요. 기기 설정 → 알림에서 이 앱을 허용해 주세요.",
  "ios-install": "아이폰은 Safari 공유 버튼 → '홈 화면에 추가'로 연 앱에서만 알림을 받을 수 있어요.",
  unsupported: "이 브라우저는 알림을 지원하지 않아요.",
};

/** 프로필 화면: 이 기기 알림 켜기/끄기 (팀 저장을 켠 기기만) */
export default function PushCard() {
  const sync = useSyncState();
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    pushStatus().then(setStatus, () => setStatus("unsupported"));
  }, []);

  if (!sync || !status) return null;
  const run = async (fn: () => Promise<PushStatus>) => {
    setBusy(true);
    setError("");
    try {
      setStatus(await fn());
    } catch (e) {
      setError(e instanceof Error ? e.message : "알림 설정에 실패했어요");
    } finally {
      setBusy(false);
    }
  };
  const canToggle = status === "on" || status === "off";

  return (
    <section className={`${cardBase} gap-3`} aria-labelledby="push-title">
      <div className="flex items-center justify-between gap-2">
        <h2 id="push-title" className="label">
          알림
        </h2>
        {status === "on" && <span className={chip}>✓ 켜짐</span>}
      </div>
      <p className="text-cap text-sub">{!sync.team && status === "off" ? "팀 저장을 먼저 켜면 알림을 받을 수 있어요." : TEXT[status]}</p>
      {canToggle && (
        <button type="button" disabled={busy || (!sync.team && status === "off")} onClick={() => run(status === "on" ? disablePush : enablePush)} className={secondaryBtn}>
          {busy ? "설정 중…" : status === "on" ? "알림 끄기" : "알림 허용하기"}
        </button>
      )}
      {error && <p className="text-cap text-sub">✕ {error}</p>}
    </section>
  );
}
