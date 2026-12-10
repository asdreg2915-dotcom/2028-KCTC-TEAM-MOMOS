"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import Mascot from "@/components/shelf/Mascot";
import { choice, primaryBtn } from "@/components/ui";
import { challenge } from "@/lib/duelOps";
import { loadLook } from "@/lib/shelf/store";
import type { Db, Duel } from "@/lib/types";

const KINDS: { kind: Duel["kind"]; name: string; about: string }[] = [
  { kind: "steal", name: "아이템 뺏기", about: "이긴 사람이 진 사람의 착장이나 컵을 가져가요." },
  { kind: "wish", name: "소원 내기", about: "이긴 사람이 진 사람에게 소원 하나를 말해요." },
];
const STAKES: { stake: NonNullable<Duel["stake"]>; name: string; about: string }[] = [
  { stake: "look", name: "캐릭터 착장", about: "진 사람은 다음 2판 동안 꾸미기를 못 하고 순정 상태로 있어요. 이긴 사람은 그 착장을 입어 볼 수 있어요." },
  { stake: "cup", name: "컵", about: "이긴 사람이 진 사람의 컵 중 원하는 것 하나를 가져가요." },
];

/** 대기실에서 한 사람 칸의 '대결'을 누르면 뜨는 신청 창: 대결 종류 → (아이템 뺏기면) 걸 것 */
export default function ChallengeSheet({ db, roomId, me, them, name, onClose }: { db: Db; roomId: string; me: string; them: string; name: string; onClose: () => void }) {
  const [kind, setKind] = useState<Duel["kind"]>("steal");
  const [stake, setStake] = useState<NonNullable<Duel["stake"]>>("look");
  return (
    <div role="dialog" aria-modal aria-label={`${name}님에게 대결 신청`} className="fx-in fixed inset-0 z-50 flex flex-col gap-4 overflow-y-auto bg-bg px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-6">
      <div className="flex min-h-12 items-center justify-between">
        <h2 className="text-title font-bold">대결 신청</h2>
        <button type="button" onClick={onClose} aria-label="닫기" className="flex size-12 items-center justify-center rounded-full bg-surface">
          <Icon name="x" className="size-6" />
        </button>
      </div>

      <div className="flex items-end justify-center gap-4 rounded-card bg-ivory py-4" aria-hidden>
        <Mascot look={loadLook(me)} className="idle idle-wait size-24" />
        <span className="num-x pb-8 text-title">VS</span>
        <Mascot look={loadLook(them)} className="idle idle-wait size-24" />
      </div>
      <p className="text-center text-body font-semibold">{name}님에게 이번 세션 대결을 신청해요</p>

      <fieldset className="flex flex-col gap-2">
        <legend className="label mb-2">대결 종류</legend>
        {KINDS.map((k) => (
          <button key={k.kind} type="button" aria-pressed={kind === k.kind} onClick={() => setKind(k.kind)} className={`flex flex-col items-start gap-1 rounded-card p-4 text-left ${kind === k.kind ? "bg-accent text-on-accent" : "bg-surface"}`}>
            <span className="text-lead font-bold">
              {kind === k.kind && "✓ "}
              {k.name}
            </span>
            <span className="text-cap opacity-80">{k.about}</span>
          </button>
        ))}
      </fieldset>

      {kind === "steal" && (
        <fieldset className="flex flex-col gap-2">
          <legend className="label mb-2">무엇을 걸까요</legend>
          <div className="flex flex-wrap gap-2">
            {STAKES.map((s) => (
              <button key={s.stake} type="button" aria-pressed={stake === s.stake} onClick={() => setStake(s.stake)} className={`${choice(stake === s.stake)} flex-1`}>
                {stake === s.stake && "✓ "}
                {s.name}
              </button>
            ))}
          </div>
          <p className="text-cap text-sub">{STAKES.find((s) => s.stake === stake)!.about}</p>
        </fieldset>
      )}

      <p className="text-cap text-sub">맞힌 세트가 많은 사람이 이겨요. 같으면 더 빨리 낸 사람, 시간도 같으면 무승부. 두 사람 채점이 끝나면 결과가 나와요.</p>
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
  );
}
