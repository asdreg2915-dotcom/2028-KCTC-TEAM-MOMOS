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

function Form({ initial, back }: { initial: Settings; back: string }) {
  const [s, setS] = useState<Settings>(initial);
  const [saved, setSaved] = useState(false);
  const rising = s.thresholds.every((t, i) => i === 0 || (t.attendance >= s.thresholds[i - 1].attendance && t.accuracy >= s.thresholds[i - 1].accuracy));
  const num = (v: string) => Math.max(0, Math.min(100, Number(v) || 0));
  const set = (i: number, k: "attendance" | "accuracy", v: string) => {
    setSaved(false);
    setS({ ...s, thresholds: s.thresholds.map((t, j) => (j === i ? { ...t, [k]: num(v) } : t)) as Settings["thresholds"] });
  };

  return (
    <main className={shellPlain}>
      <TopBar back={back} title="등급 기준" />
      <p className="text-body text-sub">브론즈가 기본이에요. 참석률로 받을 수 있는 최고 등급을 먼저 정하고, 그 안에서 정답률까지 채운 가장 높은 등급을 줘요.</p>

      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!rising) return;
          saveSettings(s);
          setSaved(true);
        }}
      >
        <section className={`${cardBase} gap-3`}>
          <div className="grid grid-cols-3 gap-2 text-cap font-semibold text-sub">
            <span>등급</span>
            <span>참석률 %</span>
            <span>정답률 %</span>
          </div>
          {s.thresholds.map((t, i) => (
            <div key={i} className="grid grid-cols-3 items-center gap-2">
              <span className="text-body font-bold">{GRADE_NAMES[i + 1].replace(" 스푼", "")}</span>
              <input aria-label={`${GRADE_NAMES[i + 1]} 참석률 기준`} inputMode="numeric" className={field} value={t.attendance} onChange={(e) => set(i, "attendance", e.target.value)} />
              <input aria-label={`${GRADE_NAMES[i + 1]} 정답률 기준`} inputMode="numeric" className={field} value={t.accuracy} onChange={(e) => set(i, "accuracy", e.target.value)} />
            </div>
          ))}
          {!rising && <p className="text-cap text-bad">✕ 위 등급일수록 기준이 같거나 높아야 해요.</p>}
        </section>

        <section className={`${cardBase} gap-3`}>
          {(
            [
              ["periodDays", "집계 기간 (일)", 7, 365],
              ["minOpportunities", "최소 참여 기회 (이보다 적으면 집계 중)", 1, 100],
              ["minAnswers", "최소 채점 문제 (이보다 적으면 집계 중)", 1, 1000],
            ] as const
          ).map(([k, label, lo, hi]) => (
            <label key={k} className="flex items-center justify-between gap-3 text-body">
              {label}
              <input
                inputMode="numeric"
                className={`${field} w-24`}
                value={s[k]}
                onChange={(e) => (setSaved(false), setS({ ...s, [k]: Math.max(lo, Math.min(hi, Number(e.target.value) || lo)) }))}
              />
            </label>
          ))}
        </section>

        <p className="text-cap text-sub">바꾼 기준은 다음 정기 집계(매주 월요일 0시)부터 적용돼요. 중간에 등급이 바뀌지 않아요.</p>
        <button type="submit" disabled={!rising} className={primaryBtn}>
          {saved ? "✓ 저장했어요" : "저장"}
        </button>
        <button type="button" className={`${textBtn} text-sub`} onClick={() => (setS(DEFAULT_SETTINGS), setSaved(false))}>
          처음 기준으로 (실버 60/50 · 골드 75/65 · 다이아 85/80 · 플래티넘 95/90, 28일)
        </button>
      </form>
    </main>
  );
}
