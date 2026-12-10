"use client";

import { useEffect } from "react";
import { adoptRoomBeans } from "@/lib/rooms";
import { useDb } from "@/lib/store";
import { startSync } from "@/lib/sync/client";

/** layout 에 하나: 열려 있는 동안 서버와 기록을 맞추고, 방에서 누가 적은 문제 원두를 내 답안지에도 넣는다 */
export default function SyncAgent() {
  const db = useDb();
  useEffect(() => startSync(), []);
  useEffect(() => {
    if (db) adoptRoomBeans(db);
  }, [db]);
  return null;
}
