"use client";

import { useState } from "react";
import { clock, parseClock } from "@/lib/rules";
import { score } from "@/lib/score";
import { pct } from "@/lib/stats";
import type { Session } from "@/lib/types";
import SetStrip from "./SetStrip";
import { card, metrics } from "./ui";

/** 라벨은 위 줄, 값은 아래 줄에 맞춘다 (점수 72 · 나머지 36이 같은 바닥선) */
const col = "flex flex-col justify-between gap-1";

/**
 * 결과 카드: 점수 · 정답률 · 기록 시간 → 세트 띠. 답안지 화면과 공유 화면이 같이 쓴다.
 * onTimeChange 를 주면 시간을 m:ss로 고칠 수 있다.
 */
export default function ResultCard({ session, onTimeChange }: { session: Session; onTimeChange?: (ms: number | null) => void }) {
  const sc = score(session);
  return (
    <section className={card} aria-label="결과">
      <dl className={metrics}>
        <div className={col}>
          <dt className="label">점수</dt>
          <dd className="num-x text-hero">
            {sc.correct}
            <span className="text-stat text-sub">/{sc.total}</span>
          </dd>
        </div>
        <div className={col}>
          <dt className="label">정답률</dt>
          <dd className="num text-stat">{sc.graded ? `${pct(sc.correct, sc.graded)}%` : "—"}</dd>
        </div>
        {onTimeChange ? (
          <TimeField key={session.timeMs ?? "none"} timeMs={session.timeMs} onSave={onTimeChange} />
        ) : (
          <div className={col}>
            <dt className="label">시간</dt>
            <dd className="num text-stat">{session.timeMs !== null ? clock(session.timeMs) : "—"}</dd>
          </div>
        )}
      </dl>
      <SetStrip session={session} />
    </section>
  );
}

/** 기록 시간: 타이머가 적고, 틀렸으면 m:ss로 고친다 */
function TimeField({ timeMs, onSave }: { timeMs: number | null; onSave: (ms: number | null) => void }) {
  const [text, setText] = useState(timeMs === null ? "" : clock(timeMs));
  const [bad, setBad] = useState(false);
  return (
    <div className={`relative ${col}`}>
      <dt className="label">
        <label htmlFor="time-input">시간</label>
      </dt>
      <dd>
        <input
          id="time-input"
          inputMode="numeric"
          value={text}
          placeholder="m:ss"
          onChange={(e) => {
            setText(e.target.value);
            setBad(false);
          }}
          onBlur={() => {
            if (!text.trim()) return onSave(null);
            const ms = parseClock(text);
            if (ms === null) return setBad(true);
            onSave(ms);
          }}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          aria-invalid={bad}
          aria-describedby="time-help"
          className={`num h-11 w-full rounded-none border-b-2 border-dashed bg-transparent text-stat text-text placeholder:text-sub focus:border-solid focus:outline-none ${bad ? "border-bad" : "border-line focus:border-accent"}`}
        />
        <span id="time-help" className={bad ? "absolute top-full mt-1 text-cap text-bad" : "sr-only"}>
          {bad ? "예: 3:12" : "눌러서 m:ss로 고칠 수 있어요"}
        </span>
      </dd>
    </div>
  );
}
