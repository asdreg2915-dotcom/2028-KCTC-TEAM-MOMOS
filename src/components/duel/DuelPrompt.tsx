"use client";

import { useState } from "react";
import { duelResult, liveDuels, needsClaim } from "@/lib/duels";
import { useFastSync } from "@/lib/sync/client";
import type { Db } from "@/lib/types";
import ClaimSheet from "./ClaimSheet";

/** 결과 화면: 이 방 대결 결과가 나면 바로 창을 띄운다 (이긴 사람 = 보상 · 소원, 무승부 = 알림). 닫으면 이 화면에선 다시 안 띄움 */
export default function DuelPrompt({ db, me, roomId }: { db: Db; me: string; roomId: string }) {
  const [shut, setShut] = useState<string[]>([]);
  // 결과 · 상대의 선택을 기다리는 동안은 3초마다 맞춘다 (화면이 보일 때만)
  const live = liveDuels(db).some((d) => {
    if (d.roomId !== roomId || (d.fromId !== me && d.toId !== me) || d.status !== "accepted") return false;
    const r = duelResult(db, d);
    return r.state === "waiting" || r.state === "playing" || (r.state === "decided" && !d.claim && !d.wish);
  });
  useFastSync(live ? 1_500 : null);
  for (const d of liveDuels(db)) {
    if (d.roomId !== roomId || (d.fromId !== me && d.toId !== me) || shut.includes(d.id)) continue;
    const r = duelResult(db, d);
    const show = (r.state === "decided" && needsClaim(d, r, me) && !d.deferredAt) || (r.state === "draw" && !d.closedAt);
    if (show && (r.state === "decided" || r.state === "draw")) return <ClaimSheet db={db} duel={d} result={r} onClose={() => setShut([...shut, d.id])} />;
  }
  return null;
}
