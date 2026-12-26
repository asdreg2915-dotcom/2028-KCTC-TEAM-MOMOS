"use client";

import Link from "next/link";
import { useState } from "react";
import { cardBase } from "@/components/ui";
import { bareProfiles, duelName, duelResult, finished, liveDuels, needsClaim } from "@/lib/duels";
import { cancelDuel, closeDuel, respond, spendWish } from "@/lib/duelOps";
import { openQuest } from "@/lib/lost";
import { GOALS } from "@/lib/shelf/goals";
import type { Db, Duel } from "@/lib/types";
import { useNow } from "../room/useNow";
import ClaimSheet from "./ClaimSheet";

const nameOf = (db: Db, id: string) => db.profiles.find((p) => p.id === id)?.name ?? "팀원";
const cupName = (id?: string) => GOALS.find((g) => g.id === id)?.cup ?? "컵";
const small = "min-h-11 rounded-full px-4 text-cap font-bold whitespace-nowrap active:opacity-60";

/**
 * 내 대결 칸 (홈 · 결과 화면): 신청 · 진행 · 결과 · 보상 · 소원. 끝나고 하루 지난 것은 안 보인다.
 * roomId 를 주면 그 방 대결만.
 */
export default function DuelBoard({ db, me, roomId }: { db: Db; me: string; roomId?: string }) {
  const now = useNow(60_000);
  const [open, setOpen] = useState<string | null>(null);
  const list = liveDuels(db).filter((d) => (d.fromId === me || d.toId === me) && (!roomId || d.roomId === roomId) && !finished(d, duelResult(db, d), now));
  if (!list.length) return null;
  const opened = list.find((d) => d.id === open);
  const openedResult = opened && duelResult(db, opened);

  return (
    <section className={`${cardBase} gap-3`} aria-label="대결">
      <h2 className="label">⚔ 대결</h2>
      <ul className="flex flex-col">
        {list.map((d) => (
          <Row key={d.id} db={db} d={d} me={me} onOpen={() => setOpen(d.id)} />
        ))}
      </ul>
      {opened && openedResult && (openedResult.state === "decided" || openedResult.state === "draw") && <ClaimSheet db={db} duel={opened} result={openedResult} onClose={() => setOpen(null)} />}
    </section>
  );
}

function Row({ db, d, me, onOpen }: { db: Db; d: Duel; me: string; onOpen: () => void }) {
  const them = d.fromId === me ? d.toId : d.fromId;
  const r = duelResult(db, d);
  const won = r.state === "decided" && r.winner.id === me;
  const lost = r.state === "decided" && r.loser.id === me;
  let line = "";
  let action: React.ReactNode = null;

  if (d.status === "declined" || d.status === "cancelled") line = d.status === "declined" ? "거절됐어요" : "취소했어요";
  else if (d.status === "pending") {
    line = d.toId === me ? "대결 신청을 받았어요" : "수락을 기다리는 중";
    action =
      d.toId === me ? (
        <span className="flex gap-2">
          <button type="button" onClick={() => respond(d.id, true)} className={`${small} bg-accent text-on-accent`}>
            수락
          </button>
          <button type="button" onClick={() => respond(d.id, false)} className={`${small} bg-raised`}>
            거절
          </button>
        </span>
      ) : (
        <button type="button" onClick={() => cancelDuel(d.id)} className={`${small} bg-raised`}>
          취소
        </button>
      );
  } else if (r.state === "waiting" || r.state === "playing") line = "두 사람 채점이 끝나면 결과가 나와요";
  else if (r.state === "draw") {
    line = "무승부 — 아무것도 오가지 않아요";
    action = (
      <button type="button" onClick={() => closeDuel(d.id)} className={`${small} bg-raised`}>
        닫기
      </button>
    );
  } else if (needsClaim(d, r, me)) {
    line = d.kind === "wish" ? (d.deferredAt ? "이겼어요! 소원은 아직 안 적었어요" : "이겼어요! 소원을 적어요") : "이겼어요! 가져올 것을 골라요";
    action = (
      <button type="button" onClick={onOpen} className={`${small} bg-accent text-on-accent`}>
        {d.kind === "wish" ? "소원 쓰기" : "보상 받기"}
      </button>
    );
  } else if (d.kind === "steal") {
    const what = d.claim?.look ? "착장" : d.claim?.cup ? cupName(d.claim.cup) : null;
    const bare = lost && d.claim?.look ? bareProfiles(db).get(me) : undefined;
    const left = !bare ? "" : openQuest(d) ? ` · 영도점에서 ${bare.items}개 더 찾기` : bare.plays ? ` · ${bare.plays}판 더 순정` : "";
    if (lost && openQuest(d))
      action = (
        <Link href="/walk" className={`${small} flex items-center bg-accent text-on-accent`}>
          찾으러 가기
        </Link>
      );
    if (won) line = what ? `이겼어요 — ${what}을(를) 가져왔어요` : "이겼어요 — 가져올 게 없었어요";
    else if (lost) line = what ? `졌어요 — ${what}을(를) 빼앗겼어요${left}` : d.claim ? "졌어요 — 빼앗긴 건 없어요" : "졌어요 — 상대가 고르는 중";
  } else {
    if (!d.wish) line = lost ? "졌어요 — 상대가 소원을 고르는 중" : "";
    else {
      line = d.usedAt ? "소원을 들어줬어요" : won ? "소원을 보냈어요" : "졌어요 — 소원을 들어줘야 해요";
      if (!d.usedAt)
        action = (
          <button type="button" onClick={() => confirm("소원을 다 들어줬나요?") && spendWish(d.id)} className={`${small} bg-accent text-on-accent`}>
            소진 완료
          </button>
        );
    }
  }

  return (
    <li className="flex flex-col gap-2 border-t border-line py-3 first:border-0 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0 flex-1">
          <span className="block text-body font-semibold">vs {nameOf(db, them)}</span>
          <span className="block text-cap text-sub">
            {duelName(d)}
            {line ? ` · ${line}` : ""}
          </span>
        </span>
        {action}
      </div>
      {d.wish && (
        <figure className={`flex flex-col gap-1 rounded-btn bg-raised p-3 ${d.usedAt ? "opacity-60" : ""}`}>
          <blockquote className="text-body font-semibold">“{d.wish.text}”</blockquote>
          <figcaption className="self-end text-cap text-sub">— {r.state === "decided" ? nameOf(db, r.winner.id) : ""}의 소원</figcaption>
        </figure>
      )}
    </li>
  );
}
