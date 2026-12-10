"use client";

import { useState } from "react";
import { addPlan, setRsvp } from "@/lib/plans";
import { announcePlan } from "@/lib/push/client";
import type { Profile } from "@/lib/types";
import { choice, field, smallPrimaryBtn } from "./ui";

/** 일정 추가 폼 (캘린더 그 날 칸에서 '일정 추가'를 누르면 펼침). 팀 전체가 기본, 팀 일정은 알림을 보낸다 */
export default function PlanForm({ me, date, onDone }: { me: Profile; date: string; onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [team, setTeamPlan] = useState(true);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const plan = addPlan({ profileId: me.id, date, time, title, ...(team ? { team: true } : {}) });
    if (team) {
      setRsvp(plan.id, me.id, "yes");
      void announcePlan(plan, me.name);
    }
    setTitle("");
    setTime("");
    onDone();
  };

  return (
      <form
        onSubmit={submit}
        className="flex flex-col gap-2 rounded-btn bg-raised p-3"
      >
        <div className="flex gap-2" role="radiogroup" aria-label="누구 일정">
          {[
            { on: true, label: "팀 전체" },
            { on: false, label: "나만" },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={team === o.on}
              onClick={() => setTeamPlan(o.on)}
              className={`${choice(team === o.on)} flex-1`}
            >
              {team === o.on && "✓ "}
              {o.label}
            </button>
          ))}
        </div>
        <input
          autoFocus
          id="plan-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="예: 모의대회, 팀 커핑"
          aria-label="일정 이름"
          maxLength={40}
          className={field}
        />
        <div className="flex gap-2">
          <input
            id="plan-time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            aria-label="시간 (선택)"
            className={`${field} min-w-0 flex-1`}
          />
          <button
            type="submit"
            disabled={!title.trim()}
            className={`${smallPrimaryBtn} px-6`}
          >
            추가
          </button>
        </div>
        {team && (
          <p className="text-cap text-sub">
            팀 일정은 알림을 켠 팀원에게 &lsquo;참석할 수 있나요?&rsquo;가 가요.
          </p>
        )}
      </form>
  );
}
