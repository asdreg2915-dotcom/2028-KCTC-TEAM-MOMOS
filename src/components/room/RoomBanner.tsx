"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TYPE } from "@/components/ui";
import { joinable, joinRoom, members } from "@/lib/rooms";
import type { Db, Profile } from "@/lib/types";
import Faces from "./Faces";
import Swipe from "./Swipe";
import { useNow } from "./useNow";

const HIDDEN = "kctc-momos:rooms-hidden";
const loadHidden = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(HIDDEN) ?? "[]");
  } catch {
    return [];
  }
};

/** 홈 맨 위: 다른 사람이 연 세션 방 → 참여하기. 옆으로 밀면 이 기기에서 숨김 */
export default function RoomBanner({ db, me }: { db: Db; me: Profile }) {
  const router = useRouter();
  const now = useNow();
  const [hidden, setHidden] = useState(loadHidden);
  const hide = (id: string) => {
    // 열린 방만 기억 (지난 방 id 는 버린다)
    const next = [
      ...hidden.filter((h) =>
        db.rooms.some((r) => r.id === h && now - r.createdAt < 86_400_000),
      ),
      id,
    ];
    setHidden(next);
    try {
      localStorage.setItem(HIDDEN, JSON.stringify(next));
    } catch {}
  };
  const rooms = joinable(db, me.id, now).filter((r) => !hidden.includes(r.id));
  if (!rooms.length) return null;
  return (
    <section className="flex flex-col gap-2" aria-label="참여할 수 있는 세션">
      {rooms.map((room) => {
        const host =
          db.profiles.find((p) => p.id === room.hostId)?.name ?? "누군가";
        const people = members(db, room.id);
        return (
          <Swipe key={room.id} onDismiss={() => hide(room.id)}>
            <div
              className="flex items-center gap-3 rounded-card bg-accent p-4 text-on-accent"
              aria-label={`${host}님의 세션. 옆으로 밀면 숨겨져요`}
            >
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <p className="text-cap font-bold uppercase">
                  {TYPE[room.setCount].name} 규격 · {room.setCount}세트
                </p>
                <p className="text-body font-bold">
                  {host}님이 세션을 열었어요
                </p>
                <div className="flex items-center gap-2">
                  <Faces
                    ids={people.map((m) => m.session.profileId)}
                    className="size-7"
                  />
                  <span className="text-cap">{people.length}명 입장</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  router.push(`/session/${joinRoom(db, room, me.id).id}`)
                }
                className="min-h-11 shrink-0 rounded-full bg-surface px-5 text-body font-bold text-text active:opacity-80"
              >
                참여하기
              </button>
            </div>
          </Swipe>
        );
      })}
    </section>
  );
}
