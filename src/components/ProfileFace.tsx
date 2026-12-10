"use client";

import Mascot from "@/components/shelf/Mascot";
import { SpoonArt } from "@/components/shelf/Spoon";
import { finishedCount, levelOf, spoonOf } from "@/lib/progress";
import { GRADE_NAMES } from "@/lib/shelf/grade";
import { loadLook } from "@/lib/shelf/store";
import type { Db } from "@/lib/types";

/**
 * 사람 얼굴 한 개: 꾸민 캐릭터 + 오른쪽에 바짝 붙여 위 스푼(곧게 세움)(배치 받았으면) · 아래 레벨 글자.
 * 프로필 목록 · 팀 통계 세션별 비교에서 같이 쓴다.
 */
const SIZE = { 10: "size-10", 12: "size-12", 14: "size-14" } as const;
const TALL = { 10: "h-10", 12: "h-12", 14: "h-14" } as const;

export default function ProfileFace({ db, id, size = 12 }: { db: Db; id: string; size?: keyof typeof SIZE }) {
  const lv = levelOf(finishedCount(db.sessions, id)).level;
  const spoon = spoonOf(db.sessions, id).placements.at(-1);
  return (
    <span className="flex shrink-0 items-center gap-0.5" role="img" aria-label={`레벨 ${lv}${spoon ? ` · ${GRADE_NAMES[spoon.grade]}` : ""}`}>
      <span className={`flex items-center justify-center rounded-full bg-ivory ${SIZE[size]}`}>
        <Mascot look={loadLook(id)} className={SIZE[size]} />
      </span>
      <span className={`flex flex-col items-start justify-between ${TALL[size]}`}>
        {spoon ? <SpoonArt grade={spoon.grade} className="ml-1 h-6 w-2" /> : <span className="h-6" />}
        <span className="num-x text-cap leading-none text-text">LV{lv}</span>
      </span>
    </span>
  );
}
