"use client";

import Mascot from "@/components/shelf/Mascot";
import { cardBase, chip, textBtn } from "@/components/ui";
import { closeRoom, isOpen, members, type MemberState } from "@/lib/rooms";
import { loadLook, useShelfDb } from "@/lib/shelf/store";
import { useFastSync } from "@/lib/sync/client";
import type { Db, Session } from "@/lib/types";
import { useNow } from "./useNow";

/** 상태마다 제자리 움직임: 대기 = 천천히 들썩, 풀이 중 = 갸웃갸웃, 제출 = 콩콩 뛰기 */
const IDLE: Record<MemberState, string> = { waiting: "idle-wait", solving: "idle-think", done: "idle-hop" };

const STATE: Record<MemberState, { label: string; tone: string }> = {
  waiting: { label: "대기", tone: "text-sub" },
  solving: { label: "풀이 중", tone: "text-accent" },
  done: { label: "제출", tone: "text-text" },
};

/** 시작 전 대기실: 같은 방에 들어온 사람들. 다 모이면 각자 시작을 누른다 */
export default function Lobby({ db, session }: { db: Db; session: Session }) {
  useShelfDb();
  // 누가 들어오는지 바로 보이게 3초마다 맞춘다
  useFastSync(3_000);
  const now = useNow(10_000);
  const room = db.rooms.find((r) => r.id === session.roomId);
  if (!room) return null;
  const people = members(db, room.id);
  const host = room.hostId === session.profileId;
  const open = isOpen(room, now);
  // 3칸씩 줄을 채우고, 입장 중이면 한 칸은 늘 비워 둔다
  const empty = open ? 3 - (people.length % 3) : (3 - (people.length % 3)) % 3;
  const name = (id: string) => db.profiles.find((p) => p.id === id)?.name ?? "알 수 없음";

  return (
    <section className={`${cardBase} gap-3`} aria-label="함께하는 사람">
      <div className="flex items-center justify-between gap-2">
        <h2 className="label">함께하는 사람 {people.length}명</h2>
        <span className={`${chip} ${open ? "text-accent" : "text-sub"}`}>{open ? "입장 중" : "입장 마감"}</span>
      </div>
      {/* 한 사람 한 칸: 전신 캐릭터가 제자리에서 숨 쉬듯 들썩이며 기다린다. 빈 칸은 점선 */}
      <ul className="grid grid-cols-3 gap-2" aria-live="polite">
        {people.map(({ session: s, state }, i) => {
          const me = s.id === session.id;
          return (
            <li key={s.id} className={`fx-land flex flex-col items-center gap-1 rounded-card bg-ivory px-1 pt-3 pb-2 ${me ? "ring-2 ring-accent" : ""}`}>
              <span className="relative flex h-24 w-full items-end justify-center">
                <span className={`idle-shadow absolute bottom-0 h-2 w-12 rounded-full bg-ivory-deep ${IDLE[state]}`} style={{ animationDelay: `${i * 230}ms` }} aria-hidden />
                <span className={`idle relative ${IDLE[state]}`} style={{ animationDelay: `${i * 230}ms` }}>
                  <Mascot look={loadLook(s.profileId)} className="size-24" />
                </span>
              </span>
              <span className="w-full truncate text-center text-body font-semibold">{name(s.profileId)}</span>
              <span className="flex flex-wrap justify-center gap-x-1 text-cap">
                <span className={`font-bold whitespace-nowrap ${STATE[state].tone}`}>{STATE[state].label}</span>
                {s.profileId === room.hostId && <span className="whitespace-nowrap text-sub">· 방장</span>}
                {me && <span className="whitespace-nowrap text-sub">· 나</span>}
              </span>
            </li>
          );
        })}
        {Array.from({ length: empty }, (_, i) => (
          <li key={`e${i}`} className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-card border-2 border-dashed border-line text-cap text-sub">
            {open ? "빈 자리" : "마감"}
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
