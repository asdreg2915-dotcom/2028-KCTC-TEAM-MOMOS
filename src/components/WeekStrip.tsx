import Link from "next/link";
import { KO_WEEK } from "./ui";

/**
 * 주간 요일 띠 (코칭 앱 홈 관례): 훈련한 날은 채운 원, 오늘은 테두리, 일정 있는 날은 점.
 * 날짜를 누르면 캘린더의 그 날로.
 */
export default function WeekStrip({ days, trained, planned, today }: { days: string[]; trained: Set<string>; planned: Set<string>; today: string }) {
  return (
    <ol className="grid grid-cols-7">
      {days.map((d, i) => {
        const done = trained.has(d);
        const isToday = d === today;
        const date = Number(d.slice(8));
        return (
          <li key={d}>
            <Link
              href={`/calendar?d=${d}`}
              aria-label={`${KO_WEEK[i]}요일 ${date}일${done ? " 훈련함" : ""}${planned.has(d) ? " 일정 있음" : ""}${isToday ? " 오늘" : ""}`}
              className="flex min-h-11 flex-col items-center gap-1 active:opacity-60"
            >
              <span className={`text-cap ${isToday ? "font-bold text-text" : "text-sub"}`}>{KO_WEEK[i]}</span>
              <span
                className={`num flex size-10 items-center justify-center rounded-full text-lead ${
                  done ? "bg-accent text-on-accent" : isToday ? "border-2 border-text" : "text-sub"
                }`}
              >
                {date}
              </span>
              <span className={`size-1 rounded-full ${planned.has(d) ? "bg-text" : ""}`} />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
