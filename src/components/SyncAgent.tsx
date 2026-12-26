"use client";

import { useEffect } from "react";
import { bareProfiles, cupTrades } from "@/lib/duels";
import { adoptRoomBeans, sweep } from "@/lib/rooms";
import { setDuelEffects } from "@/lib/shelf/store";
import { loadDb, useDb } from "@/lib/store";
import { startSync, syncReceived } from "@/lib/sync/client";

/** layout 에 하나: 열려 있는 동안 서버와 기록을 맞추고, 방에서 누가 적은 문제 원두를 내 답안지에도 넣고, 대결 결과(순정 · 오간 컵)를 선반에 알린다 */
export default function SyncAgent() {
  const db = useDb();
  useEffect(() => startSync(), []);
  // 5분 안에 시작 안 한 세션 · 답 없는 대결 지우기. 팀 기록을 받기 전에는 하지 않는다 (다른 기기에서 이미 시작했을 수 있음)
  useEffect(() => {
    const t = setInterval(() => syncReceived() && sweep(loadDb(), Date.now()), 5_000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!db) return;
    adoptRoomBeans(db);
    setDuelEffects({ bare: bareProfiles(db), ...cupTrades(db) });
  }, [db]);
  return null;
}
