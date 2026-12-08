"use client";

import Link from "next/link";
import { weekOf } from "@/lib/calendar";
import { today, ymd } from "@/lib/store";
import type { Plan, Session } from "@/lib/types";
import { WEEKDAYS } from "./ui";

/** 이번 주 월~일: 기록은 점, 일정은 주황 밑줄 */
export default function WeekStrip({ sessions, plans }: { sessions: Session[]; plans: Plan[] }) {
  const t = today();
  return (
    <div className="grid grid-cols-7">
      {weekOf(new Date()).map((d, i) => {
        const key = ymd(d);
        const n = sessions.filter((s) => s.date === key).length;
        const hasPlan = plans.some((p) => p.date === key);
        const isToday = key === t;
        return (
          <Link
            key={key}
            href={`/calendar?d=${key}`}
            className="flex flex-col items-center gap-1 py-1 active:opacity-60"
          >
            <span className="font-mono text-[11px] text-muted">{WEEKDAYS[i]}</span>
            <span
              className={`flex size-9 items-center justify-center rounded-full text-lg font-bold tabular-nums ${
                isToday ? "bg-ink text-bg" : ""
              }`}
            >
              {d.getDate()}
            </span>
            <span className="flex h-2 items-center gap-0.5">
              {Array.from({ length: Math.min(n, 3) }, (_, k) => (
                <i key={k} className="block size-1.5 rounded-full bg-ink" />
              ))}
              {hasPlan && <i className="block h-[3px] w-3 rounded-full bg-accent" />}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
