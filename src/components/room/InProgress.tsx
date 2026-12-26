"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import { TYPE } from "@/components/ui";
import { idle } from "@/lib/idle";
import { members } from "@/lib/rooms";
import type { Db, Session } from "@/lib/types";
import Faces from "./Faces";
import { useNow } from "./useNow";

/** 홈 '진행 중': 아직 제출 안 한 내 답안지(방). 끝낸 세션만 '최근 기록'으로 간다.
 *  열고 10분 안에 시작 안 하면 사라진다 (lib/idle) */
export default function InProgress({ db, sessions: all }: { db: Db; sessions: Session[] }) {
  const now = useNow(5_000);
  const sessions = all.filter((s) => !idle(s, now));
  if (!sessions.length) return null;
  return (
    <section className="flex flex-col gap-2" aria-label="진행 중">
      <h2 className="text-lead font-bold">진행 중</h2>
      {sessions.map((s) => {
        const room = s.roomId ? db.rooms.find((r) => r.id === s.roomId) : undefined;
        const host = room ? db.profiles.find((p) => p.id === room.hostId)?.name : undefined;
        const people = room ? members(db, room.id) : [];
        const state = s.startedAt !== null || s.untimed ? "풀이 중" : "시작 전";
        return (
          <Link key={s.id} href={`/session/${s.id}`} className="flex min-h-11 items-center gap-3 rounded-card bg-surface p-4 active:opacity-80">
            <span className={`num text-stat ${TYPE[s.setCount].text}`}>{s.setCount}</span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-body font-bold">
                {s.setCount}세트 · {state}
              </span>
              <span className="text-cap text-sub">{host ? `${host}님의 방 · ${people.length}명` : "혼자 푸는 답안지"}</span>
            </span>
            {people.length > 1 && <Faces ids={people.map((m) => m.session.profileId)} className="size-7" />}
            <Icon name="next" className="size-5 text-sub" />
          </Link>
        );
      })}
    </section>
  );
}
