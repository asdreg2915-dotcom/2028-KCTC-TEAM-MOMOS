"use client";

import Mascot from "@/components/shelf/Mascot";
import { SpoonArt } from "@/components/shelf/Spoon";
import { finishedCount, levelOf, spoonOf } from "@/lib/progress";
import { GRADE_NAMES } from "@/lib/shelf/grade";
import { loadLook } from "@/lib/shelf/store";
import type { Db } from "@/lib/types";

/**
 * 사람 얼굴 한 개: 꾸민 캐릭터 + 오른쪽 위 작은 스푼(배치 받았으면) + 아래 레벨 배지.
 * 프로필 목록 · 팀 통계 세션별 비교에서 같이 쓴다. size 는 캐릭터 지름 (Tailwind size-N 단위)
 */
const SIZE = { 10: "size-10", 12: "size-12", 14: "size-14" } as const;

export default function ProfileFace({ db, id, size = 12 }: { db: Db; id: string; size?: keyof typeof SIZE }) {
  const lv = levelOf(finishedCount(db.sessions, id)).level;
  const spoon = spoonOf(db.sessions, id).placements.at(-1);
  return (
    <span className="relative flex shrink-0 flex-col items-center pb-2" role="img" aria-label={`레벨 ${lv}${spoon ? ` · ${GRADE_NAMES[spoon.grade]}` : ""}`}>
      <span className={`flex items-center justify-center rounded-full bg-ivory ${SIZE[size]}`}>
        <Mascot look={loadLook(id)} className={SIZE[size]} />
      </span>
      {spoon && <SpoonArt grade={spoon.grade} className="absolute -top-1 -right-1 h-6 w-2 rotate-12" />}
      <span className="num-x absolute bottom-0 rounded-full bg-accent px-1 text-cap text-on-accent">LV {lv}</span>
    </span>
  );
}
