"use client";

import Link from "next/link";
import { spoonOf } from "@/lib/progress";
import { GRADE_NAMES } from "@/lib/shelf/grade.ts";
import { loadLook, useShelfDb } from "@/lib/shelf/store";
import { useDb } from "@/lib/store";
import Mascot from "./Mascot";
import { SpoonArt } from "./Spoon";

/**
 * 홈 오른쪽 위: 내가 꾸민 캐릭터가 가운데, 스푼 등급(최근 5판 배치)은 오른쪽 아래에 작게 겹친다. 누르면 바로 내 선반.
 * 첫 배치 전이면 스푼은 그리지 않는다.
 */
export default function Avatar({ id, name }: { id: string; name: string }) {
  const sdb = useShelfDb();
  const db = useDb();
  const last = db ? spoonOf(db.sessions, id).placements.at(-1) : undefined;
  const label = last ? ` · ${GRADE_NAMES[last.grade]}` : " · 스푼 배치 전";
  return (
    <Link href="/shelf" aria-label={`${name}의 내 선반${label}`} className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-ivory active:opacity-80">
      {sdb && <Mascot look={loadLook(id)} className="size-14" />}
      {last && <SpoonArt grade={last.grade} className="absolute -right-1 -bottom-1 h-8 w-3 rotate-12" />}
    </Link>
  );
}
