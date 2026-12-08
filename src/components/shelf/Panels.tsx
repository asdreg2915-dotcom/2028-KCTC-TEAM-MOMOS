import Link from "next/link";
import { resetScope } from "@/lib/shelf/store";
import { GRADE_NAMES } from "@/lib/shelf/grade.ts";
import { SCENARIOS, type Scenario } from "@/lib/shelf/demo";
import type { GradeState, Settings } from "@/lib/shelf/types.ts";
import { cardBase, chip, choice, metrics, textBtn } from "../ui";

/** 내 기록 / 데모 전환. 데모면 늘 '데모 데이터'를 크게 표시하고 시나리오를 고른다 */
export function DemoBar({ path, scenario }: { path: string; scenario: Scenario | null }) {
  const tab = (on: boolean) => `flex min-h-11 flex-1 items-center justify-center rounded-btn text-body font-semibold ${on ? "bg-surface text-text" : "text-sub"}`;
  return (
    <div className="flex flex-col gap-2">
      <nav className="flex gap-1 rounded-btn bg-raised p-1" aria-label="보기">
        <Link href={path} className={tab(!scenario)} aria-current={!scenario ? "page" : undefined}>
          내 기록
        </Link>
        <Link href={`${path}?demo=${scenario?.id ?? SCENARIOS[0].id}`} className={tab(!!scenario)} aria-current={scenario ? "page" : undefined}>
          데모
        </Link>
      </nav>
      {scenario && (
        <section className={`${cardBase} gap-2 border-2 border-dashed border-warn`} aria-label="데모 데이터">
          <p className="flex items-center gap-2 text-body font-bold text-warn">△ 데모 데이터 · 실제 등급이 아니에요</p>
          <div className="flex flex-wrap gap-2">
            {SCENARIOS.map((s) => (
              <Link key={s.id} href={`${path}?demo=${s.id}`} className={choice(s.id === scenario.id)} aria-current={s.id === scenario.id ? "true" : undefined}>
                {s.name}
              </Link>
            ))}
          </div>
          <p className="text-cap text-sub">{scenario.about}</p>
          <button type="button" onClick={() => resetScope(`demo:${scenario.id}`)} className={`${textBtn} self-start text-sub`}>
            이 데모 처음 상태로
          </button>
        </section>
      )}
    </div>
  );
}

const day = (t: number) => new Date(t).toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });

/** 등급 카드: 이름 · 참석률 · 정답률 · 이유 · 다음 집계 */
export function GradeCard({ g, settings }: { g: GradeState | null; settings: Settings | null }) {
  if (!g) return <section className={`${cardBase} min-h-40`} aria-busy aria-label="스푼 등급" />;
  const title = g.status === "unlinked" ? "등급 계산 전" : g.status === "collecting" ? "집계 중" : GRADE_NAMES[g.grade];
  const mark = g.change === "up" ? "▲ 승급" : g.change === "down" ? "▼ 강등" : null;
  return (
    <section className={`${cardBase} gap-4`} aria-label="스푼 등급">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-title font-bold">{title}</h2>
        {mark && <span className={`${chip} ${g.change === "up" ? "text-ok" : "text-bad"}`}>{mark}</span>}
      </div>
      <dl className={metrics}>
        <div>
          <dt className="label">참석률</dt>
          <dd className="num text-stat">{g.attendance === null ? "—" : `${g.attendance}%`}</dd>
        </div>
        <div>
          <dt className="label">정답률</dt>
          <dd className="num text-stat">{g.accuracy === null ? "—" : `${g.accuracy}%`}</dd>
        </div>
        <div>
          <dt className="label">기간</dt>
          <dd className="num text-stat">{settings?.periodDays ?? 28}일</dd>
        </div>
      </dl>
      <p className="text-body font-semibold">{g.reason}</p>
      <p className="text-cap text-sub">
        {g.status === "unlinked"
          ? "채점 기록은 연결돼 있어 정답 목표 컵은 받을 수 있어요. 등급은 참석 기록이 생기면 매겨요."
          : `참석률이 먼저, 정답률은 그다음. 끝난 일정 ${g.opportunities}회 · 채점 ${g.answers}문제 기준. 다음 정기 집계 ${day(g.nextAt)}.`}
      </p>
    </section>
  );
}
