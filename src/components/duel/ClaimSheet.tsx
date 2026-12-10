"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Cup from "@/components/shelf/Cup";
import Mascot from "@/components/shelf/Mascot";
import { choice, field, primaryBtn, secondaryBtn } from "@/components/ui";
import { BARE_SESSIONS, type DuelResult, duelName } from "@/lib/duels";
import { claimCup, claimLook, closeDuel, deferDuel, writeWish } from "@/lib/duelOps";
import { clock } from "@/lib/rules";
import { GOALS } from "@/lib/shelf/goals";
import { loadLook, loadOwnLook, scopeOf, useShelfDb } from "@/lib/shelf/store";
import type { Db, Duel } from "@/lib/types";

const nameOf = (db: Db, id: string) => db.profiles.find((p) => p.id === id)?.name ?? "팀원";

/**
 * 대결 결과 창 (이긴 사람): 아이템 뺏기면 컵 고르기 · 착장 뺏기, 소원 내기면 소원 적기 또는 '나중에 하기'.
 * 무승부면 결과만 보여 주고 닫는다.
 */
export default function ClaimSheet({ db, duel, result, onClose }: { db: Db; duel: Duel; result: Extract<DuelResult, { state: "decided" | "draw" }>; onClose: () => void }) {
  const sdb = useShelfDb();
  const [cup, setCup] = useState<string | null>(null);
  const [wear, setWear] = useState(true);
  const [wish, setWish] = useState("");
  const [a, b] = result.state === "decided" ? [result.winner, result.loser] : [result.a, result.b];
  const loser = b.id;
  const winner = a.id;
  const cups = sdb ? scopeOf(sdb, loser).owned.map((c) => GOALS.find((g) => g.id === c.id)).filter((g) => !!g) : [];
  const done = (fn: () => void) => {
    fn();
    onClose();
  };

  return createPortal(
    <div role="dialog" aria-modal aria-label="대결 결과" className="fx-in fixed inset-0 z-50 flex flex-col gap-4 overflow-y-auto bg-ivory px-4 pt-[max(env(safe-area-inset-top),1.5rem)] pb-6 text-center">
      <p className="fx-pop text-title font-bold" style={{ animationDelay: "300ms" }}>
        {result.state === "draw" ? "무승부!" : "대결 승리!"}
      </p>
      <p className="fx-rise text-cap text-sub" style={{ animationDelay: "600ms" }}>
        {duelName(duel)}
      </p>
      <div className="fx-rise flex items-end justify-center gap-2" style={{ animationDelay: "900ms" }}>
        {[a, b].map((s, i) => (
          <div key={s.id} className="flex flex-1 flex-col items-center gap-1">
            <Mascot look={loadLook(s.id)} className={`idle ${result.state === "decided" && i === 0 ? "idle-hop size-32" : "idle-wait size-24"}`} />
            <span className="text-body font-bold">{nameOf(db, s.id)}</span>
            <span className="num text-lead whitespace-nowrap">
              {s.correct}/{s.total} · {s.timeMs === null ? "—" : clock(s.timeMs)}
            </span>
          </div>
        ))}
      </div>

      <div className="fx-rise flex flex-col gap-3 text-left" style={{ animationDelay: "1500ms" }}>
        {result.state === "draw" ? (
          <>
            <p className="text-center text-body">점수도 시간도 같아서 아무것도 오가지 않아요.</p>
            <button type="button" className={primaryBtn} onClick={() => done(() => closeDuel(duel.id))}>
              확인
            </button>
          </>
        ) : duel.kind === "wish" ? (
          <>
            <label htmlFor="wish" className="label">
              {nameOf(db, loser)}님에게 바라는 소원
            </label>
            <textarea id="wish" value={wish} onChange={(e) => setWish(e.target.value)} maxLength={300} rows={3} placeholder="예: 다음 커핑 때 커피 사 주기" className={`${field} min-h-24 py-3`} />
            <button type="button" className={primaryBtn} disabled={!wish.trim()} onClick={() => done(() => writeWish(duel.id, wish))}>
              소원 보내기
            </button>
            <button type="button" className={secondaryBtn} onClick={() => done(() => deferDuel(duel.id))}>
              나중에 하기
            </button>
            <p className="text-cap text-sub">나중에 하면 홈의 대결 칸에서 언제든 소원을 적을 수 있어요.</p>
          </>
        ) : duel.stake === "look" ? (
          <>
            <div className="flex flex-col items-center gap-2 rounded-card bg-surface p-4">
              <Mascot look={loadOwnLook(loser)} className="size-32" />
              <p className="text-center text-body">
                {nameOf(db, loser)}님의 착장을 빼앗아요. {nameOf(db, loser)}님은 다음 {BARE_SESSIONS}판 동안 순정 상태로 꾸미기를 못 해요.
              </p>
            </div>
            <button type="button" aria-pressed={wear} onClick={() => setWear(!wear)} className={choice(wear)}>
              {wear ? "✓ " : ""}빼앗은 착장 내 캐릭터에 입기
            </button>
            <button type="button" className={primaryBtn} onClick={() => done(() => claimLook(duel, winner, loser, wear))}>
              착장 뺏기
            </button>
          </>
        ) : cups.length ? (
          <>
            <p className="label">{nameOf(db, loser)}님의 컵 중 하나를 골라요</p>
            <div className="grid grid-cols-3 gap-2">
              {cups.map((g) => (
                <button key={g.id} type="button" aria-pressed={cup === g.id} onClick={() => setCup(g.id)} className={`flex flex-col items-center gap-1 rounded-card p-2 ${cup === g.id ? "bg-surface ring-2 ring-accent" : "bg-surface/60"}`}>
                  <Cup id={g.id} className="size-16" />
                  <span className="text-cap">{g.cup}</span>
                </button>
              ))}
            </div>
            <button type="button" className={primaryBtn} disabled={!cup} onClick={() => done(() => claimCup(duel, winner, loser, cup))}>
              이 컵 가져오기
            </button>
          </>
        ) : (
          <>
            <p className="text-center text-body">{nameOf(db, loser)}님은 아직 컵이 없어서 가져올 게 없어요.</p>
            <button type="button" className={primaryBtn} onClick={() => done(() => claimCup(duel, winner, loser, null))}>
              확인
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
