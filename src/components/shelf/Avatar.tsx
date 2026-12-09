"use client";

import Link from "next/link";
import { GRADE_NAMES } from "@/lib/shelf/grade.ts";
import { loadLook, scopeOf, useShelfDb } from "@/lib/shelf/store";
import Mascot from "./Mascot";
import { SpoonArt } from "./Spoon";

/**
 * 홈 오른쪽 위: 내가 꾸민 캐릭터가 가운데, 스푼 등급은 오른쪽 아래에 작게 겹친다. 누르면 바로 내 선반.
 * 등급을 아직 받지 않았으면(판정 전) 스푼은 그리지 않고, 집계 중 · 계산 전이면 흐리게.
 */
export default function Avatar({ id, name }: { id: string; name: string }) {
  const sdb = useShelfDb();
  const grade = sdb ? scopeOf(sdb, id).grade : null;
  const ranked = grade?.status === "ranked";
  const label = !grade ? "" : grade.status === "unlinked" ? " · 스푼 등급 계산 전" : ranked ? ` · ${GRADE_NAMES[grade.grade]}` : " · 스푼 등급 집계 중";
  return (
    <Link href="/shelf" aria-label={`${name}의 내 선반${label}`} className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-ivory active:opacity-80">
      {sdb && <Mascot look={loadLook(id)} className="size-14" />}
      {grade && <SpoonArt grade={grade.grade} muted={!ranked} className="absolute -right-1 -bottom-1 h-8 w-3 rotate-12" />}
    </Link>
  );
}
