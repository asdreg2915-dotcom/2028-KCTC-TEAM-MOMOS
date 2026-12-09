"use client";

import { useEffect } from "react";
import { startSync } from "@/lib/sync/client";

/** layout 에 하나: 팀 코드를 넣은 기기면 열려 있는 동안 서버(또는 시트)와 기록을 맞춘다 */
export default function SyncAgent() {
  useEffect(() => startSync(), []);
  return null;
}
