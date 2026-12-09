"use client";

import Mascot from "@/components/shelf/Mascot";
import { cardBase, chip, textBtn } from "@/components/ui";
import { closeRoom, isOpen, members, type MemberState } from "@/lib/rooms";
import { loadLook, useShelfDb } from "@/lib/shelf/store";
import { useFastSync } from "@/lib/sync/client";
import type { Db, Session } from "@/lib/types";
import { useNow } from "./useNow";

const STATE: Record<MemberState, { label: string; tone: string }> = {
  waiting: { label: "대기", tone: "text-sub" },
  solving: { label: "풀이 중", tone: "text-accent" },
  done: { label: "제출", tone: "text-text" },
};

/** 시작 전 대기실: 같은 방에 들어온 사람들. 다 모이면 각자 시작을 누른다 */
export default function Lobby({ db, session }: { db: Db; session: Session }) {
  useShelfDb();
  // 누가 들어오는지 바로 보이게 5초마다 맞춘다
  useFastSync(5_000);
  const now = useNow(10_000);
  const room = db.rooms.find((r) => r.id === session.roomId);
  if (!room) return null;
  const people = members(db, room.id);
  const host = room.hostId === session.profileId;
  const open = isOpen(room, now);
  const name = (id: string) => db.profiles.find((p) => p.id === id)?.name ?? "알 수 없음";

  return (
    <section className={`${cardBase} gap-3`} aria-label="함께하는 사람">
      <div className="flex items-center justify-between gap-2">
        <h2 className="label">함께하는 사람 {people.length}명</h2>
        <span className={`${chip} ${open ? "text-accent" : "text-sub"}`}>{open ? "입장 중" : "입장 마감"}</span>
      </div>
      <ul className="flex flex-col gap-2" aria-live="polite">
        {people.map(({ session: s, state }) => (
          <li key={s.id} className="flex items-center gap-3">
            <span className="rounded-full bg-ivory">
              <Mascot look={loadLook(s.profileId)} className="size-10" />
            </span>
            <span className="flex-1 text-body font-semibold">
              {name(s.profileId)}
              {s.profileId === room.hostId && <span className="text-cap text-sub"> · 방장</span>}
              {s.id === session.id && <span className="text-cap text-sub"> · 나</span>}
            </span>
            <span className={`text-cap font-bold ${STATE[state].tone}`}>{STATE[state].label}</span>
          </li>
        ))}
      </ul>
      <p className="text-cap text-sub">
        {open ? "다른 기기 홈 위에 '참여하기'가 떠요. " : ""}모두 들어오면 각자 시작을 누르고, 다 풀면 각자 타임. 기기마다 시간은 따로 재요.
      </p>
      {host && open && (
        <button type="button" onClick={() => closeRoom(room.id)} className={`${textBtn} self-start px-0 text-accent`}>
          입장 마감하기
        </button>
      )}
    </section>
  );
}
