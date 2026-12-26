import { KO_WEEK } from "@/components/ui";
import { ymd } from "@/lib/calendar";

interface Props {
  weeks: (Date | null)[][];
  today: string;
  selected: string;
  onSelect: (d: string) => void;
  count: (d: string) => number;
  hasPlan: (d: string) => boolean;
}

/** 달력: 숫자만 두고 아래 작은 표시로 — 기록은 채운 점(세션 수만큼, 3개까지), 일정은 빈 고리. 고른 날은 잉크 동그라미, 오늘은 테두리 */
export default function MonthGrid({ weeks, today, selected, onSelect, count, hasPlan }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <div className="grid grid-cols-7">
        {KO_WEEK.map((w) => (
          <span key={w} className="py-1 text-center text-cap text-sub">
            {w}
          </span>
        ))}
      </div>
      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7">
          {week.map((d, di) => {
            if (!d) return <span key={di} />;
            const key = ymd(d);
            const n = count(key);
            const plan = hasPlan(key);
            const on = key === selected;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelect(key)}
                aria-label={`${d.getMonth() + 1}월 ${d.getDate()}일${key === today ? " 오늘" : ""} 기록 ${n}개${plan ? " 일정 있음" : ""}`}
                aria-pressed={on}
                className="flex min-h-13 flex-col items-center gap-1 active:opacity-60"
              >
                <span
                  className={`num flex size-9 items-center justify-center rounded-full text-lead ${on ? "bg-accent text-on-accent" : key === today ? "border-2 border-accent" : n || plan ? "" : "text-sub"}`}
                >
                  {d.getDate()}
                </span>
                <span className="flex h-2 items-center gap-0.5" aria-hidden>
                  {Array.from({ length: Math.min(n, 3) }, (_, i) => (
                    <i key={i} className="block size-2 rounded-full bg-accent" />
                  ))}
                  {plan && <i className="block size-2 rounded-full border border-accent" />}
                </span>
              </button>
            );
          })}
        </div>
      ))}
      <p className="flex items-center justify-end gap-3 pt-1 text-cap text-sub" aria-hidden>
        <span className="flex items-center gap-1">
          <i className="block size-2 rounded-full bg-accent" /> 기록
        </span>
        <span className="flex items-center gap-1">
          <i className="block size-2 rounded-full border border-accent" /> 일정
        </span>
      </p>
    </div>
  );
}
