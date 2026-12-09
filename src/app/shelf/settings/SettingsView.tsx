"use client";

import { useState } from "react";
import TopBar from "@/components/TopBar";
import { cardBase, field, primaryBtn, shellPlain, textBtn } from "@/components/ui";
import { DEFAULT_SETTINGS, GRADE_NAMES } from "@/lib/shelf/grade.ts";
import { saveSettings, useShelfDb } from "@/lib/shelf/store";
import type { Settings } from "@/lib/shelf/types.ts";
import { useSearchParams } from "next/navigation";

/** 등급 기준 · 집계 기간 설정. 바꾼 기준은 다음 정기 집계(월요일 0시)부터 적용된다 */
export default function SettingsView() {
  const sdb = useShelfDb();
  const q = useSearchParams().get("demo");
  const back = `/shelf${q ? `?demo=${q}` : ""}`;
  if (!sdb)
    return (
      <main className={shellPlain}>
        <TopBar back={back} title="등급 기준" />
      </main>
    );
  return <Form key={JSON.stringify(sdb.settings)} initial={sdb.settings} back={back} />;
}

type Draft = { rows: { attendance: string; accuracy: string }[]; periodDays: string; minOpportunities: string; minAnswers: string };
const EXTRA = [
  ["periodDays", "집계 기간 (일)", 7, 365],
  ["minOpportunities", "최소 참여 기회 (이보다 적으면 집계 중)", 1, 100],
  ["minAnswers", "최소 채점 문제 (이보다 적으면 집계 중)", 1, 1000],
] as const;
const toDraft = (s: Settings): Draft => ({
  rows: s.thresholds.map((t) => ({ attendance: String(t.attendance), accuracy: String(t.accuracy) })),
  periodDays: String(s.periodDays),
  minOpportunities: String(s.minOpportunities),
  minAnswers: String(s.minAnswers),
});
/** 칸은 입력하는 동안 글자 그대로 두고(지우고 다시 쓰기 가능), 저장할 때만 숫자로 검사한다 */
const int = (v: string, lo: number, hi: number) => (/^\d{1,4}$/.test(v.trim()) && +v >= lo && +v <= hi ? +v : null);

function Form({ initial, back }: { initial: Settings; back: string }) {
  const [d, setD] = useState<Draft>(() => toDraft(initial));
  const [saved, setSaved] = useState(false);
  const edit = (next: Draft) => (setSaved(false), setD(next));
  const rows = d.rows.map((r) => ({ attendance: int(r.attendance, 0, 100), accuracy: int(r.accuracy, 0, 100) }));
  const extra = EXTRA.map(([k, , lo, hi]) => int(d[k], lo, hi));
  const valid = rows.every((r) => r.attendance !== null && r.accuracy !== null) && extra.every((x) => x !== null);
  const rising = rows.every((t, i) => i === 0 || ((t.attendance ?? 0) >= (rows[i - 1].attendance ?? 0) && (t.accuracy ?? 0) >= (rows[i - 1].accuracy ?? 0)));
  const ok = valid && rising;
  const set = (i: number, k: "attendance" | "accuracy", v: string) => edit({ ...d, rows: d.rows.map((r, j) => (j === i ? { ...r, [k]: v.replace(/[^\d]/g, "") } : r)) });
  const bad = (v: string, lo: number, hi: number) => (int(v, lo, hi) === null ? "border-bad" : "");

  return (
    <main className={shellPlain}>
      <TopBar back={back} title="등급 기준" />
      <p className="text-body text-sub">브론즈가 기본이에요. 참석률로 받을 수 있는 최고 등급을 먼저 정하고, 그 안에서 정답률까지 채운 가장 높은 등급을 줘요.</p>

      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!ok) return;
          saveSettings({
            thresholds: rows.map((r) => ({ attendance: r.attendance!, accuracy: r.accuracy! })) as Settings["thresholds"],
            periodDays: extra[0]!,
            minOpportunities: extra[1]!,
            minAnswers: extra[2]!,
          });
          setSaved(true);
        }}
      >
        <section className={`${cardBase} gap-3`}>
          <div className="grid grid-cols-3 gap-2 text-cap font-semibold text-sub">
            <span>등급</span>
            <span>참석률 %</span>
            <span>정답률 %</span>
          </div>
          {d.rows.map((t, i) => (
            <div key={i} className="grid grid-cols-3 items-center gap-2">
              <span className="text-body font-bold">{GRADE_NAMES[i + 1].replace(" 스푼", "")}</span>
              <input aria-label={`${GRADE_NAMES[i + 1]} 참석률 기준`} inputMode="numeric" className={`${field} min-w-0 ${bad(t.attendance, 0, 100)}`} value={t.attendance} onChange={(e) => set(i, "attendance", e.target.value)} />
              <input aria-label={`${GRADE_NAMES[i + 1]} 정답률 기준`} inputMode="numeric" className={`${field} min-w-0 ${bad(t.accuracy, 0, 100)}`} value={t.accuracy} onChange={(e) => set(i, "accuracy", e.target.value)} />
            </div>
          ))}
          {!rows.every((r) => r.attendance !== null && r.accuracy !== null) && <p className="text-cap text-bad">✕ 0~100 사이 숫자를 넣어 주세요.</p>}
          {!rising && <p className="text-cap text-bad">✕ 위 등급일수록 기준이 같거나 높아야 해요.</p>}
        </section>

        <section className={`${cardBase} gap-3`}>
          {EXTRA.map(([k, label, lo, hi]) => (
            <label key={k} className="flex items-center justify-between gap-3 text-body">
              <span>
                {label}
                {int(d[k], lo, hi) === null && <span className="block text-cap text-bad">✕ {lo}~{hi}</span>}
              </span>
              <input inputMode="numeric" className={`${field} w-24 ${bad(d[k], lo, hi)}`} value={d[k]} onChange={(e) => edit({ ...d, [k]: e.target.value.replace(/[^\d]/g, "") })} />
            </label>
          ))}
        </section>

        <p className="text-cap text-sub">바꾼 기준은 다음 정기 집계(매주 월요일 0시)부터 적용돼요. 중간에 등급이 바뀌지 않아요.</p>
        <button type="submit" disabled={!ok} className={primaryBtn}>
          {saved ? "✓ 저장했어요" : "저장"}
        </button>
        <button type="button" className={`${textBtn} text-sub`} onClick={() => edit(toDraft(DEFAULT_SETTINGS))}>
          처음 기준으로 (실버 60/50 · 골드 75/65 · 다이아 85/80 · 플래티넘 95/90, 28일)
        </button>
      </form>
    </main>
  );
}
