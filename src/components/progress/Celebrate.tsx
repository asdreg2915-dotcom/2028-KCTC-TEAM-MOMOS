"use client";

import { useEffect, useState } from "react";
import { finishedCount, levelOf, spoonOf } from "@/lib/progress";
import { realInputs } from "@/lib/shelf/realInputs";
import { useShelfDb } from "@/lib/shelf/store";
import { useEvaluate } from "@/lib/shelf/useEvaluate";
import { syncSettled, useSyncState } from "@/lib/sync/client";
import CupReward from "./CupReward";
import type { Db } from "@/lib/types";
import LevelUp from "./LevelUp";
import SpoonReveal from "./SpoonReveal";

/**
 * 홈에서(세션을 끝내고 '저장'하면 오는 곳): 레벨 업 → 스푼 발표 → 새 컵 순으로 보여 준다.
 * 레벨 · 배치는 이 기기에서 마지막으로 본 값보다 늘었을 때, 컵은 서버 판정이 새로 준 것.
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
  const sdb = useShelfDb();
  const me = db.profiles.find((p) => p.id === profileId) ?? null;
  const real = realInputs(db, sdb, me);
  const settled = syncSettled(sync);
  // 첫 팀 저장을 받은 뒤에 판정 (안 그러면 새 기기에서 이미 받은 컵을 또 '새 컵'으로 보여 줌)
  const { awarded } = useEvaluate(profileId, settled ? real.key : null, real.facts);
  const [cupsDone, setCupsDone] = useState<string>("");
  // 홈이 그려지고 잠깐 숨을 고른 뒤에 효과를 띄운다 (바로 뜨면 무슨 일인지 놓침)
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!settled) return;
    const t = setTimeout(() => setArmed(true), 900);
    return () => clearTimeout(t);
  }, [settled]);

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

  if (!armed || !seen?.[profileId]) return null;
  const mine = seen[profileId];
  const mark = (patch: Partial<Seen[string]>) => {
    const next = { ...seen, [profileId]: { ...mine, ...patch } };
    write(next);
    setSeen(next);
  };

  // 기록을 지워 레벨 · 배치가 내려가면 본 값도 같이 내린다 (다시 오르면 그때 효과)
  if (level < mine.level || place < mine.place) {
    queueMicrotask(() => mark({ level: Math.min(level, mine.level), place: Math.min(place, mine.place) }));
    return null;
  }
  if (level > mine.level) return <LevelUp from={mine.level} count={count} onClose={() => mark({ level })} />;
  if (place > mine.place) {
    const p = spoon.placements[place - 1];
    return <SpoonReveal p={p} prev={spoon.placements[place - 2]?.grade ?? null} onClose={() => mark({ place })} />;
  }
  if (awarded.length && cupsDone !== awarded.join()) return <CupReward cups={awarded} onClose={() => setCupsDone(awarded.join())} />;
  return null;
}
