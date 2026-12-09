"use client";

import { useState } from "react";
import Icon from "./Icon";
import { card, choice, chip, field, smallPrimaryBtn, textBtn } from "./ui";
import { addPlan, deletePlan, setRsvp } from "@/lib/plans";
import { announcePlan } from "@/lib/push/client";
import type { Db, Plan, Profile, Rsvp } from "@/lib/types";

const ANSWERS: { id: Rsvp["answer"]; label: string; glyph: string }[] = [
  { id: "yes", label: "참석", glyph: "○" },
  { id: "maybe", label: "미정", glyph: "△" },
  { id: "no", label: "불참", glyph: "✕" },
];

/** 내가 보는 일정 = 내 개인 일정 + 팀 전체 일정 */
export const visiblePlans = (db: Db, me: Profile) =>
  db.plans.filter((p) => p.team || p.profileId === me.id);

/** 아직 답하지 않은 다가오는 팀 일정 */
export const unanswered = (db: Db, me: Profile, from: string) =>
  db.plans.filter(
    (p) =>
      p.team &&
      p.date >= from &&
      p.profileId !== me.id &&
      !db.rsvps.some((r) => r.planId === p.id && r.profileId === me.id),
  );

/** 캘린더의 그 날 일정 카드: 팀 일정은 참석 답 + 누가 답했는지, 추가 폼은 나만/팀 전체 */
export default function PlanList({
  db,
  me,
  date,
}: {
  db: Db;
  me: Profile;
  date: string;
}) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [team, setTeamPlan] = useState(true);
  const plans = visiblePlans(db, me)
    .filter((p) => p.date === date)
    .sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const plan = addPlan({
      profileId: me.id,
      date,
      time,
      title,
      ...(team ? { team: true } : {}),
    });
    if (team) {
      setRsvp(plan.id, me.id, "yes");
      void announcePlan(plan, me.name);
    }
    setTitle("");
    setTime("");
  };

  return (
    <section className={card} aria-label="일정">
      <h3 className="label">일정</h3>
      {plans.length === 0 && (
        <p className="text-body text-sub">이 날 일정이 없어요.</p>
      )}
      {plans.length > 0 && (
        <ul className="flex flex-col">
          {plans.map((p) => (
            <PlanRow key={p.id} db={db} me={me} plan={p} />
          ))}
        </ul>
      )}
      <form
        onSubmit={submit}
        className="flex flex-col gap-2 border-t border-line pt-4"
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
    </section>
  );
}

function PlanRow({ db, me, plan }: { db: Db; me: Profile; plan: Plan }) {
  const answers = db.rsvps.filter((r) => r.planId === plan.id);
  const mine = answers.find((r) => r.profileId === me.id)?.answer;
  const name = (id: string) =>
    db.profiles.find((p) => p.id === id)?.name ?? "팀원";
  const author = plan.profileId === me.id ? "나" : name(plan.profileId);

  return (
    <li className="flex flex-col gap-2 border-t border-line py-3 first:border-0 first:pt-0">
      <div className="flex min-h-11 items-center gap-3">
        <span className="num w-14 shrink-0 text-lead text-accent">
          {plan.time || "종일"}
        </span>
        <span className="flex flex-1 flex-col">
          <span className="flex items-center gap-2 text-body font-semibold">
            {plan.title}
            {plan.team && <span className={chip}>팀</span>}
          </span>
          {plan.team && (
            <span className="text-cap text-sub">{author} 추가</span>
          )}
        </span>
        {plan.profileId === me.id && (
          <button
            type="button"
            onClick={() => deletePlan(plan.id)}
            aria-label={`${plan.title} 일정 삭제`}
            className={`${textBtn} -mr-3 text-sub`}
          >
            <Icon name="x" className="size-5" />
          </button>
        )}
      </div>
      {plan.team && (
        <>
          <div
            className="grid grid-cols-3 gap-2"
            role="group"
            aria-label={`${plan.title} 참석 여부`}
          >
            {ANSWERS.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={mine === a.id}
                onClick={() => setRsvp(plan.id, me.id, a.id)}
                className={choice(mine === a.id)}
              >
                {a.glyph} {a.label}
              </button>
            ))}
          </div>
          <p className="text-cap text-sub">
            {ANSWERS.map((a) => {
              const who = answers
                .filter((r) => r.answer === a.id)
                .map((r) => (r.profileId === me.id ? "나" : name(r.profileId)));
              return `${a.label} ${who.length}${who.length ? ` (${who.join(", ")})` : ""}`;
            }).join(" · ")}
          </p>
        </>
      )}
    </li>
  );
}
