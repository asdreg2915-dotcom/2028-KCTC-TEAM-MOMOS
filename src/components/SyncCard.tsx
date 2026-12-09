"use client";

import { useEffect, useState } from "react";
import { setTeam, syncNow, useSyncState } from "@/lib/sync/client";
import { cardBase, chip, field, secondaryBtn, smallPrimaryBtn, textBtn } from "./ui";

const WHERE = { server: "서버", sheets: "구글 시트" } as Record<string, string>;

function ago(t: number) {
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 60) return "방금";
  if (s < 3600) return `${Math.floor(s / 60)}분 전`;
  return new Date(t).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" });
}

/** 프로필 화면의 팀 저장 카드: 팀 코드를 넣으면 이 기기 기록을 서버(안 되면 구글 시트)와 맞춘다 */
export default function SyncCard() {
  const s = useSyncState();
  const [status, setStatus] = useState<{ enabled: boolean; backends: string[]; teamCode?: boolean; commit?: string | null } | null>(null);
  const [code, setCode] = useState("");

  useEffect(() => {
    fetch("/api/sync", { cache: "no-store" })
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus({ enabled: false, backends: [] }));
  }, []);

  if (!s) return null;
  const where = status?.backends.map((b) => WHERE[b]).join(" → ");

  return (
    <section className={`${cardBase} gap-3`} aria-labelledby="sync-title">
      <div className="flex items-center justify-between gap-2">
        <h2 id="sync-title" className="label">
          팀 저장
        </h2>
        {s.team && <span className={chip}>{s.error ? "✕ 저장 안 됨" : "✓ 켜짐"}</span>}
      </div>

      {status && !status.enabled ? (
        <div className="flex flex-col gap-1">
          <p className="text-body">지금은 이 기기에만 저장돼요.</p>
          <p className="text-cap text-sub">
            {status.backends.length ? "✓" : "✕"} 저장소(Blob · 시트) {status.backends.length ? "연결됨" : "없음"} · {status.teamCode ? "✓" : "✕"} 팀 코드(SYNC_TEAM_CODE){" "}
            {status.teamCode ? "있음" : "없음"}
            {status.commit ? ` · 배포 ${status.commit}` : ""}
          </p>
        </div>
      ) : s.team ? (
        <>
          <p className="text-body" aria-live="polite">
            {s.busy ? "맞추는 중…" : s.last ? `${ago(s.last)} ${WHERE[s.backend ?? ""] ?? ""}에 저장` : "아직 맞추지 않았어요"}
          </p>
          {s.error && <p className="text-cap font-semibold">✕ {s.error}</p>}
          <p className="text-cap text-sub">기록은 먼저 이 기기에 저장되고, 팀 코드를 넣은 다른 기기와 자동으로 맞춰져요. 저장소: {where}</p>
          <div className="flex gap-2">
            <button type="button" className={`${secondaryBtn} flex-1`} disabled={s.busy} onClick={() => void syncNow()}>
              지금 맞추기
            </button>
            <button type="button" className={`${textBtn} px-3 text-sub`} onClick={() => confirm("이 기기에서 팀 저장을 끌까요? 기록은 이 기기에 그대로 남아요.") && setTeam(null)}>
              끄기
            </button>
          </div>
        </>
      ) : (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setTeam(code);
          }}
        >
          <p className="text-cap text-sub">팀 코드를 넣으면 기록·캐릭터·선반이 서버에 저장되고 다른 기기와 맞춰져요. 서버가 안 되면 구글 시트에 저장해요.</p>
          <div className="flex gap-2">
            <input className={`${field} flex-1`} value={code} onChange={(e) => setCode(e.target.value)} placeholder="팀 코드" aria-label="팀 코드" autoComplete="off" />
            <button type="submit" disabled={!code.trim()} className={smallPrimaryBtn}>
              켜기
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
