"use client";

import { useState } from "react";
import { between, duelName, liveDuels } from "@/lib/duels";
import { cancelDuel, respond } from "@/lib/duelOps";
import type { Db } from "@/lib/types";
import ChallengeSheet from "./ChallengeSheet";

const name = (db: Db, id: string) => db.profiles.find((p) => p.id === id)?.name ?? "팀원";

/** 대기실 한 사람 칸 아래: 대결 신청 버튼, 신청했으면 '신청함'(누르면 취소), 수락됐으면 '대결 중' */
export function DuelSlot({ db, roomId, me, them, can }: { db: Db; roomId: string; me: string; them: string; can: boolean }) {
  const [open, setOpen] = useState(false);
  const d = between(db, roomId, me, them);
  if (d?.status === "accepted") return <span className="flex min-h-11 items-center text-cap font-bold whitespace-nowrap">⚔ 대결 중</span>;
  if (d?.status === "pending")
    return d.fromId === me ? (
      <button type="button" onClick={() => confirm("대결 신청을 취소할까요?") && cancelDuel(d.id)} className="min-h-11 text-cap font-semibold whitespace-nowrap text-sub">
        ⚔ 신청함
      </button>
    ) : (
      <span className="flex min-h-11 items-center text-cap font-bold whitespace-nowrap text-accent">⚔ 신청 받음</span>
    );
  if (!can) return null;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-full bg-surface px-4 text-cap font-bold whitespace-nowrap active:opacity-60" aria-label={`${name(db, them)}님에게 대결 신청`}>
        ⚔ 대결
      </button>
      {open && <ChallengeSheet db={db} roomId={roomId} me={me} them={them} name={name(db, them)} onClose={() => setOpen(false)} />}
    </>
  );
}

/** 대기실 위: 나에게 온 대결 신청 (수락 · 거절) */
export function DuelInbox({ db, roomId, me }: { db: Db; roomId: string; me: string }) {
  const inbox = liveDuels(db).filter((d) => d.roomId === roomId && d.toId === me && d.status === "pending");
  if (!inbox.length) return null;
  return (
    <ul className="flex flex-col gap-2" aria-label="받은 대결 신청">
      {inbox.map((d) => (
        <li key={d.id} className="fx-land flex flex-col gap-3 rounded-card bg-accent p-4 text-on-accent">
          <p className="text-body font-semibold">
            ⚔ {name(db, d.fromId)}님이 대결을 신청했어요
            <span className="block text-cap opacity-80">{duelName(d)}</span>
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => respond(d.id, true)} className="min-h-12 rounded-full bg-surface text-body font-bold text-text active:opacity-80">
              수락
            </button>
            <button type="button" onClick={() => respond(d.id, false)} className="min-h-12 rounded-full border border-on-accent text-body font-bold active:opacity-80">
              거절
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
