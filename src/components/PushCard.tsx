"use client";

import { useEffect, useState } from "react";
import { disablePush, enablePush, pushStatus, testPush, type PushStatus } from "@/lib/push/client";
import { useSyncState } from "@/lib/sync/client";
import { cardBase, chip, primaryBtn, secondaryBtn, textBtn } from "./ui";

const TEXT: Record<PushStatus, string> = {
  on: "팀 일정이 올라오면 이 기기로 '참석할 수 있나요?' 알림이 와요.",
  off: "알림을 허용하면 팀원이 팀 일정을 추가할 때 참석할 수 있는지 물어봐요.",
  denied: "알림이 차단돼 있어요. 아이폰: 설정 → 알림 → MOMOS에서 허용 · 안드로이드: 주소창 옆 자물쇠 → 알림 허용 후 다시 열어 주세요.",
  "ios-install": "",
  unsupported: "이 브라우저는 알림을 지원하지 않아요. 크롬·사파리 최신 버전에서 열어 주세요.",
};

/** 프로필 화면 맨 위: 이 기기 알림 허용 · 시험 알림 · 끄기 */
export default function PushCard() {
  const sync = useSyncState();
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    pushStatus().then(setStatus, () => setStatus("unsupported"));
  }, []);

  if (!sync || !status) return null;
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMsg("");
    try {
      await fn();
    } catch (e) {
      setMsg(`✕ ${e instanceof Error ? e.message : "알림 설정에 실패했어요"}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={`${cardBase} gap-3`} aria-labelledby="push-title">
      <div className="flex items-center justify-between gap-2">
        <h2 id="push-title" className="label">
          알림
        </h2>
        {status === "on" && <span className={chip}>✓ 허용됨</span>}
      </div>

      {status === "ios-install" ? (
        <div className="flex flex-col gap-2">
          <p className="text-body">아이폰은 홈 화면 앱에서만 알림을 받을 수 있어요.</p>
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-cap text-sub">
            <li>Safari 아래 공유 버튼(네모에 화살표)을 눌러요</li>
            <li>&lsquo;홈 화면에 추가&rsquo; → 추가</li>
            <li>홈 화면의 MOMOS 앱을 열고 여기서 &lsquo;알림 허용하기&rsquo;</li>
          </ol>
          <p className="text-cap text-sub">기록은 서버에 자동 저장돼서 홈 화면 앱에서도 그대로 보여요.</p>
        </div>
      ) : (
        <p className="text-cap text-sub">{sync.off && status === "off" ? "팀 저장을 다시 켜면 알림을 받을 수 있어요." : TEXT[status]}</p>
      )}

      {status === "off" && (
        <button
          type="button"
          disabled={busy || sync.off}
          className={primaryBtn}
          onClick={() =>
            run(async () => {
              const next = await enablePush();
              setStatus(next);
              if (next === "on") setMsg("✓ 알림을 허용했어요. 시험 알림으로 확인해 보세요.");
            })
          }
        >
          {busy ? "설정 중…" : "알림 허용하기"}
        </button>
      )}
      {status === "on" && (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy}
            className={`${secondaryBtn} flex-1`}
            onClick={() => run(async () => setMsg((await testPush()) ? "✓ 시험 알림을 보냈어요. 잠시 뒤 도착해요." : "✕ 이 기기 알림 주소가 없어요. 끄고 다시 허용해 주세요."))}
          >
            시험 알림 보내기
          </button>
          <button type="button" disabled={busy} className={`${textBtn} px-3 text-sub`} onClick={() => run(async () => setStatus(await disablePush()))}>
            끄기
          </button>
        </div>
      )}
      {msg && (
        <p className="text-cap text-sub" aria-live="polite">
          {msg}
        </p>
      )}
    </section>
  );
}
