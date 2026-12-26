"use client";

import { DuelInbox, DuelSlot } from "@/components/duel/LobbyDuel";
import Mascot from "@/components/shelf/Mascot";
import { useRef, useState } from "react";
import { cardBase, chip, choice, textBtn } from "@/components/ui";
import { closeRoom, isOpen, members, type MemberState, setRoomMap, TOSS_KEEP_MS, tossBean } from "@/lib/rooms";
import { loadLook, useShelfDb } from "@/lib/shelf/store";
import { useFastSync } from "@/lib/sync/client";
import type { Db, Session } from "@/lib/types";
import BeanToss from "./BeanToss";
import { LOBBY_MAPS, MapBackdrop, mapName } from "./LobbyMap";
import Poke from "./Poke";
import { useNow } from "./useNow";

/** 상태마다 제자리 움직임: 대기 = 천천히 들썩, 풀이 중 = 갸웃갸웃, 제출 = 콩콩 뛰기 */
const IDLE: Record<MemberState, string> = {
  waiting: "idle-wait",
  solving: "idle-think",
  done: "idle-hop",
};

const STATE: Record<MemberState, { label: string; tone: string }> = {
  waiting: { label: "대기", tone: "text-sub" },
  solving: { label: "풀이 중", tone: "text-accent" },
  done: { label: "제출", tone: "text-text" },
};

/** 시작 전 대기실: 같은 방에 들어온 사람들. 다 모이면 각자 시작을 누른다 */
export default function Lobby({ db, session }: { db: Db; session: Session }) {
  useShelfDb();
  // 누가 들어오는지 바로 보이게 3초마다 맞춘다
  useFastSync(1_500);
  const now = useNow(10_000);
  const grid = useRef<HTMLUListElement>(null);
  const [hits, setHits] = useState<Record<string, number>>({});
  const [picking, setPicking] = useState(false);
  const room = db.rooms.find((r) => r.id === session.roomId);
  if (!room) return null;
  const tosses = (db.tosses ?? []).filter((t) => t.roomId === room.id && now - t.at < TOSS_KEEP_MS + 10_000);
  const onHit = (id: string) => {
    setHits((h) => ({ ...h, [id]: (h[id] ?? 0) + 1 }));
    if (id === session.profileId) navigator.vibrate?.([20, 40, 20]);
  };
  const people = members(db, room.id);
  const host = room.hostId === session.profileId;
  const myState = people.find((m) => m.session.id === session.id)?.state ?? "waiting";
  const open = isOpen(db, room, now);
  // 3칸씩 줄을 채우고, 입장 중이면 한 칸은 늘 비워 둔다
  const empty = open ? 3 - (people.length % 3) : (3 - (people.length % 3)) % 3;
  const name = (id: string) => db.profiles.find((p) => p.id === id)?.name ?? "알 수 없음";

  return (
    <section className={`${cardBase} gap-3`} aria-label="함께하는 사람">
      <div className="flex items-center justify-between gap-2">
        <h2 className="label">함께하는 사람 {people.length}명</h2>
        <span className="flex flex-wrap justify-end gap-1">
          {host ? (
            <button type="button" className={`${chip} text-text`} aria-expanded={picking} aria-label={`대기실 맵 고르기: ${mapName(room.map)}`} onClick={() => setPicking(!picking)}>
              {mapName(room.map)} {picking ? "▴" : "▾"}
            </button>
          ) : (
            <span className={`${chip} text-text`}>{mapName(room.map)}</span>
          )}
          <span className={`${chip} ${open ? "text-accent" : "text-sub"}`}>{open ? "입장 중" : "입장 마감"}</span>
        </span>
      </div>
      {host && picking && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="대기실 맵">
          {LOBBY_MAPS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={choice((room.map ?? "oncheonjang") === m.id)}
              aria-pressed={(room.map ?? "oncheonjang") === m.id}
              onClick={() => {
                setRoomMap(room.id, m.id);
                setPicking(false);
              }}
            >
              {m.name}
            </button>
          ))}
        </div>
      )}
      <DuelInbox db={db} roomId={room.id} me={session.profileId} />
      {/* 한 사람 한 칸: 전신 캐릭터가 제자리에서 숨 쉬듯 들썩이며 기다린다. 빈 칸은 점선 */}
      <div className="relative">
        <BeanToss box={grid} tosses={tosses} onHit={onHit} />
        <ul ref={grid} className="grid grid-cols-3 gap-2" aria-live="polite">
          {people.map(({ session: s, state }, i) => {
            const me = s.id === session.id;
            return (
              <li key={s.id} data-pid={s.profileId} className={`fx-land relative flex flex-col items-center gap-1 overflow-hidden rounded-card bg-ivory px-1 pt-3 pb-2 ${me ? "ring-2 ring-accent" : ""}`}>
                <MapBackdrop map={room.map} />
                <Poke idle={IDLE[state]} label={name(s.profileId)} hit={hits[s.profileId] ?? 0} onTap={me ? undefined : () => tossBean(room.id, session.profileId, s.profileId)}>
                  {(cls) => (
                    <>
                      <span
                        className={`idle-shadow absolute bottom-0 h-2 w-12 rounded-full bg-ivory-deep ${cls}`}
                        style={{
                          animationDelay: cls === IDLE[state] ? `${i * 230}ms` : undefined,
                        }}
                        aria-hidden
                      />
                      <span
                        className={`idle relative ${cls}`}
                        style={{
                          animationDelay: cls === IDLE[state] ? `${i * 230}ms` : undefined,
                        }}
                      >
                        <Mascot look={loadLook(s.profileId)} className="size-24" />
                      </span>
                    </>
                  )}
                </Poke>
                <span className="relative w-full truncate text-center text-body font-semibold">{name(s.profileId)}</span>
                <span className="flex flex-wrap justify-center gap-x-1 text-cap">
                  <span className={`font-bold whitespace-nowrap ${STATE[state].tone}`}>{STATE[state].label}</span>
                  {s.profileId === room.hostId && <span className="whitespace-nowrap text-sub">· 방장</span>}
                  {me && <span className="whitespace-nowrap text-sub">· 나</span>}
                </span>
                {!me && <DuelSlot db={db} roomId={room.id} me={session.profileId} them={s.profileId} can={myState === "waiting" && state !== "done"} />}
              </li>
            );
          })}
          {Array.from({ length: empty }, (_, i) => (
            <li key={`e${i}`} className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-card border-2 border-dashed border-line text-cap text-sub">
              {open ? "빈 자리" : "마감"}
            </li>
          ))}
        </ul>
      </div>
      {host && open && (
        <button type="button" onClick={() => closeRoom(room.id)} className={`${textBtn} self-start px-0 text-accent`}>
          입장 마감하기
        </button>
      )}
    </section>
  );
}
