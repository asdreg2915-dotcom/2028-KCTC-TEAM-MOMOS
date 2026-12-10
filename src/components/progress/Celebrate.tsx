"use client";

import { useEffect, useState } from "react";
import { finishedCount, levelOf, spoonOf } from "@/lib/progress";
import { useSyncState } from "@/lib/sync/client";
import type { Db } from "@/lib/types";
import LevelUp from "./LevelUp";
import SpoonReveal from "./SpoonReveal";

/**
 * 홈에서: 이 기기에서 마지막으로 본 레벨 · 배치 수보다 늘었으면 레벨 업 → 스푼 발표 순으로 보여 준다.
 * 처음 쓰는 기기는 팀 저장에서 지난 기록을 받아 온 뒤(또는 저장을 끈 기기면 바로) 지금 상태를 본 것으로 적어 두기만 한다.
 * 그래야 새로 설치한 홈 화면 앱에서 지난 기록으로 한꺼번에 터지지 않는다.
 */
const KEY = "kctc-momos:seen:v1";
type Seen = Record<string, { level: number; place: number }>;
const load = (): Seen => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
};
const write = (s: Seen) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
};

export default function Celebrate({ db, profileId }: { db: Db; profileId: string }) {
  const count = finishedCount(db.sessions, profileId);
  const level = levelOf(count).level;
  const spoon = spoonOf(db.sessions, profileId);
  const place = spoon.placements.length;
  const [seen, setSeen] = useState<Seen | null>(null);
  const sync = useSyncState();
  const settled = !!sync && (sync.off || sync.last !== null || !!sync.error || sync.needCode);

  useEffect(() => {
    if (!settled) return;
    const s = load();
    if (!s[profileId]) {
      s[profileId] = { level, place };
      write(s);
    }
    setSeen(s);
    // 프로필이 바뀌거나 처음 맞춘 뒤에만 다시 읽는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId, settled]);

  if (!seen?.[profileId]) return null;
  const mine = seen[profileId];
  const mark = (patch: Partial<Seen[string]>) => {
    const next = { ...seen, [profileId]: { ...mine, ...patch } };
    write(next);
    setSeen(next);
  };

  if (level > mine.level) return <LevelUp from={mine.level} count={count} onClose={() => mark({ level })} />;
  if (place > mine.place) {
    const p = spoon.placements[place - 1];
    return <SpoonReveal p={p} prev={spoon.placements[place - 2]?.grade ?? null} onClose={() => mark({ place })} />;
  }
  return null;
}
