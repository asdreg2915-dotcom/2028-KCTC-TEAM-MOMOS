"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon";
import { choice, primaryBtn } from "@/components/ui";
import { challenge } from "@/lib/duelOps";
import type { Db, Duel } from "@/lib/types";

const KINDS: { kind: Duel["kind"]; name: string; about: string }[] = [
  { kind: "steal", name: "아이템 뺏기", about: "이긴 사람이 진 사람의 착장이나 컵을 가져가요." },
  { kind: "wish", name: "소원 내기", about: "이긴 사람이 진 사람에게 소원 하나를 말해요." },
];
const STAKES: { stake: NonNullable<Duel["stake"]>; name: string; about: string }[] = [
  { stake: "look", name: "캐릭터 착장", about: "진 사람은 산책 영도점에서 빼앗긴 소품을 다 찾을 때까지 꾸미기를 못 하고 순정 상태로 있어요. 이긴 사람은 그 착장을 입어 볼 수 있어요." },
  { stake: "cup", name: "컵", about: "이긴 사람이 진 사람의 컵 중 원하는 것 하나를 가져가요." },
];

/**
 * 대기실에서 한 사람 칸의 '대결'을 누르면 뜨는 작은 창: 대결 종류 → (아이템 뺏기면) 걸 것 → 신청.
 * 칸(움직이는 카드) 안에 갇히지 않게 body 에 띄운다.
 */
export default function ChallengeSheet({ roomId, me, them, name, db, onClose }: { db: Db; roomId: string; me: string; them: string; name: string; onClose: () => void }) {
  const [kind, setKind] = useState<Duel["kind"]>("steal");
  const [stake, setStake] = useState<NonNullable<Duel["stake"]>>("look");
  const about = kind === "wish" ? KINDS[1].about : STAKES.find((s) => s.stake === stake)!.about;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text/40 px-6" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal aria-label={`${name}님에게 대결 신청`} className="fx-in flex w-full max-w-sm flex-col gap-4 rounded-card bg-surface p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="min-w-0 text-lead font-bold">⚔ {name}님과 대결</h2>
          <button type="button" onClick={onClose} aria-label="닫기" className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-full">
            <Icon name="x" className="size-5" />
          </button>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="label mb-2">대결 종류</legend>
          <div className="flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <button key={k.kind} type="button" aria-pressed={kind === k.kind} onClick={() => setKind(k.kind)} className={`${choice(kind === k.kind)} flex-1`}>
                {k.name}
              </button>
            ))}
          </div>
        </fieldset>
        {kind === "steal" && (
          <fieldset className="flex flex-col gap-2">
            <legend className="label mb-2">무엇을 걸까요</legend>
            <div className="flex flex-wrap gap-2">
              {STAKES.map((s) => (
                <button key={s.stake} type="button" aria-pressed={stake === s.stake} onClick={() => setStake(s.stake)} className={`${choice(stake === s.stake)} flex-1`}>
                  {s.name}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <p className="text-cap text-sub">{about} 맞힌 세트가 많은 사람이 이겨요(같으면 빠른 사람).</p>
        <button
          type="button"
          className={primaryBtn}
          onClick={() => {
            challenge(db, roomId, me, them, kind, kind === "steal" ? stake : undefined);
            onClose();
          }}
        >
          대결 신청하기
        </button>
      </div>
    </div>,
    document.body,
  );
}
