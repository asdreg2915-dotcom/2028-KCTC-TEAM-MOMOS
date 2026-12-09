"use client";

import { useState } from "react";
import { headers, restoreBackup } from "@/lib/sync/client";
import { secondaryBtn, textBtn } from "./ui";

/** "2026-12-09T14" → "12월 9일 오후 2시" */
function label(hour: string) {
  const [d, h] = hour.split("T");
  const [, m, day] = d.split("-").map(Number);
  const n = Number(h);
  return `${m}월 ${day}일 ${n < 12 ? "오전" : "오후"} ${n % 12 || 12}시`;
}

/** 서버 백업에서 되살리기: 그 시각에 있던 기록 중 지금 없는 것만 다시 넣는다 (지금 기록은 그대로) */
export default function BackupList() {
  const [list, setList] = useState<string[] | null>(null);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");

  const open = async () => {
    setMsg("");
    const res = await fetch("/api/sync?backups=1", { cache: "no-store", headers: headers() }).catch(() => null);
    const body = res?.ok ? await res.json() : { backups: [] };
    setList(body.backups ?? []);
  };
  const restore = async (hour: string) => {
    if (!confirm(`${label(hour)} 백업에서 지금 없는 기록을 되살릴까요? 지금 있는 기록은 바뀌지 않아요.`)) return;
    setBusy(hour);
    try {
      const n = await restoreBackup(hour);
      setMsg(n ? `✓ 기록 ${n}개를 되살렸어요` : "✓ 이 백업의 기록은 이미 모두 있어요");
    } catch (e) {
      setMsg(`✕ ${e instanceof Error ? e.message : "되살리지 못했어요"}`);
    } finally {
      setBusy("");
    }
  };

  if (!list)
    return (
      <button type="button" className={`${textBtn} self-start text-sub`} onClick={() => void open()}>
        백업에서 되살리기
      </button>
    );
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-3">
      <p className="label">서버 백업 (시간마다)</p>
      {list.length === 0 && <p className="text-cap text-sub">아직 백업이 없어요. 저장하면 시간마다 하나씩 쌓여요.</p>}
      <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto">
        {list.map((h) => (
          <li key={h}>
            <button type="button" className={`${secondaryBtn} w-full justify-between`} disabled={!!busy} onClick={() => void restore(h)}>
              <span>{label(h)}</span>
              <span className="text-cap text-sub">{busy === h ? "되살리는 중…" : "되살리기"}</span>
            </button>
          </li>
        ))}
      </ul>
      {msg && (
        <p className="text-cap text-sub" aria-live="polite">
          {msg}
        </p>
      )}
    </div>
  );
}
