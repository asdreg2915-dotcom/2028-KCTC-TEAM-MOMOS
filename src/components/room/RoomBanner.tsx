"use client";

import { useRouter } from "next/navigation";
import { TYPE } from "@/components/ui";
import { joinable, joinRoom, members } from "@/lib/rooms";
import type { Db, Profile } from "@/lib/types";
import Faces from "./Faces";
import { useNow } from "./useNow";

/** 홈 맨 위: 다른 사람이 연 세션 방 → 참여하기 */
export default function RoomBanner({ db, me }: { db: Db; me: Profile }) {
  const router = useRouter();
  const now = useNow();
  const rooms = joinable(db, me.id, now);
  if (!rooms.length) return null;
  return (
    <section className="flex flex-col gap-2" aria-label="참여할 수 있는 세션">
      {rooms.map((room) => {
        const host = db.profiles.find((p) => p.id === room.hostId)?.name ?? "누군가";
        const people = members(db, room.id);
        return (
          <div key={room.id} className="flex items-center gap-3 rounded-card bg-accent p-4 text-on-accent">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="text-cap font-bold uppercase">
                {TYPE[room.setCount].name} 규격 · {room.setCount}세트
              </p>
              <p className="text-body font-bold">{host}님이 세션을 열었어요</p>
              <div className="flex items-center gap-2">
                <Faces ids={people.map((m) => m.session.profileId)} className="size-7" />
                <span className="text-cap">{people.length}명 입장</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => router.push(`/session/${joinRoom(db, room, me.id).id}`)}
              className="min-h-11 shrink-0 rounded-full bg-surface px-5 text-body font-bold text-text active:opacity-80"
            >
              참여하기
            </button>
          </div>
        );
      })}
    </section>
  );
}
