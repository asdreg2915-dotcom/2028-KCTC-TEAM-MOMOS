import type { Session } from "@/lib/types";

/**
 * 세트 결과 띠: 세트마다 한 칸. ✓ 맞힘(ok) · ✕ 틀림(bad) · 번호만 = 아직 채점 전.
 * 상태는 색만이 아니라 기호로도 읽힌다.
 */
export default function SetStrip({ session, size = "md" }: { session: Session; size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-6" : "h-8";
  return (
    <ol className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${session.setCount}, minmax(0, 1fr))` }}>
      {session.sets.map((set, i) => {
        const graded = set.answer !== null;
        const right = graded && set.pick === set.answer;
        const cls = !graded ? "bg-raised text-sub" : right ? "bg-ok text-on-accent" : "bg-bad text-on-accent";
        return (
          <li
            key={i}
            aria-label={`${i + 1}세트 ${!graded ? "채점 전" : right ? "맞힘" : "틀림"}`}
            className={`flex ${h} items-center justify-center rounded-mark text-cap font-bold ${cls} first:rounded-l-cell last:rounded-r-cell`}
          >
            {!graded ? i + 1 : right ? "✓" : "✕"}
          </li>
        );
      })}
    </ol>
  );
}
