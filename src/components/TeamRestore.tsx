"use client";

import { useState } from "react";
import { setTeam, useSyncState } from "@/lib/sync/client";
import { field, smallPrimaryBtn } from "./ui";

/**
 * 처음 화면(프로필 고르기) 아래: 팀 기록을 자동으로 불러오는 상태. 아이폰 '홈 화면에 추가' 앱처럼 저장 공간이 새로 생겨도
 * 앱을 열면 서버에서 기록·캐릭터가 들어온다. 서버가 잠겨 있을 때만 팀 코드를 묻는다.
 */
export default function TeamRestore() {
  const s = useSyncState();
  const [code, setCode] = useState("");
  if (!s || s.off) return null;
  if (s.needCode)
    return (
      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setTeam(code);
        }}
      >
        <p className="text-cap text-sub">팀 코드를 넣으면 팀 기록·캐릭터를 불러와요.</p>
        <div className="flex gap-2">
          <input className={`${field} min-w-0 flex-1`} value={code} onChange={(e) => setCode(e.target.value)} placeholder="팀 코드" aria-label="팀 코드" autoComplete="off" />
          <button type="submit" disabled={!code.trim()} className={smallPrimaryBtn}>
            불러오기
          </button>
        </div>
      </form>
    );
  return (
    <p className="text-cap text-sub" aria-live="polite">
      {s.busy && !s.last ? "팀 기록을 불러오는 중…" : s.error ? `✕ ${s.error}` : s.last ? "✓ 팀 기록과 자동으로 맞춰요" : "팀 기록을 불러오는 중…"}
    </p>
  );
}
