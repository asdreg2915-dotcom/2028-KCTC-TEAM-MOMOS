"use client";

import { useState } from "react";
import { setTeam, useSyncState } from "@/lib/sync/client";
import { field, smallPrimaryBtn } from "./ui";

/**
 * 처음 화면(프로필 고르기): 이 저장 공간에 아직 팀 저장이 없으면 팀 코드로 기록·캐릭터를 불러온다.
 * 아이폰 '홈 화면에 추가' 앱은 Safari 와 저장 공간이 따로라, 처음 열면 비어 있다.
 */
export default function TeamRestore() {
  const s = useSyncState();
  const [code, setCode] = useState("");
  if (!s) return null;
  if (s.team)
    return (
      <p className="text-cap text-sub" aria-live="polite">
        {s.busy ? "팀 기록을 불러오는 중…" : s.error ? `✕ ${s.error}` : "✓ 팀 기록과 맞췄어요"}
      </p>
    );
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setTeam(code);
      }}
    >
      <p className="text-cap text-sub">다른 기기나 Safari에서 쓰던 기록·캐릭터가 있으면 팀 코드로 불러와요.</p>
      <div className="flex gap-2">
        <input className={`${field} min-w-0 flex-1`} value={code} onChange={(e) => setCode(e.target.value)} placeholder="팀 코드" aria-label="팀 코드" autoComplete="off" />
        <button type="submit" disabled={!code.trim()} className={smallPrimaryBtn}>
          불러오기
        </button>
      </div>
    </form>
  );
}
