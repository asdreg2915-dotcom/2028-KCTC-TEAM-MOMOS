"use client";

import { useState } from "react";

/**
 * 단일 계열 막대 (dataviz 규칙): 한 색(accent), 막대 ≤24px, 끝만 4px 둥글게, 값은 막대 끝에,
 * 가는 기준선 하나. 막대를 누르면(또는 초점) 위 읽기 줄에 자세한 값. 값은 모두 막대 위에도 있어서
 * 누르기는 보조 기능: 8개일 때 칸 폭이 44px보다 좁아도(약 40px) 허용, 대신 칸 사이 틈 없이 붙인다.
 */
export interface Bar {
  key: string;
  label: string;
  /** 0–100, 데이터 없으면 null */
  value: number | null;
  detail: string;
}

export function ColumnChart({ bars, caption, emphasizeLast = false }: { bars: Bar[]; caption: string; emphasizeLast?: boolean }) {
  const [active, setActive] = useState<string | null>(null);
  const shown = bars.find((b) => b.key === active);
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="flex min-h-6 items-baseline justify-between gap-2 text-cap text-sub" aria-live="polite">
        <span>{caption}</span>
        {shown && (
          <span className="text-text">
            <b className="num text-lead">{shown.value === null ? "—" : `${shown.value}%`}</b> {shown.label} · {shown.detail}
          </span>
        )}
      </figcaption>
      <div className="flex h-40 items-end border-b border-line">
        {bars.map((b, i) => {
          const accent = !emphasizeLast || i === bars.length - 1;
          return (
            <button
              key={b.key}
              type="button"
              onClick={() => setActive(b.key === active ? null : b.key)}
              onFocus={() => setActive(b.key)}
              onBlur={() => setActive(null)}
              aria-label={`${b.label} ${b.value === null ? "기록 없음" : `${b.value}%`} ${b.detail}`}
              className={`flex h-full flex-1 flex-col items-center justify-end gap-1 ${active === b.key ? "opacity-100" : active ? "opacity-50" : ""}`}
            >
              <span className="num text-body leading-none">{b.value === null ? "" : b.value}</span>
              <span
                className={`w-full max-w-6 rounded-t-mark ${accent ? "bg-accent" : "bg-sub"}`}
                style={{ height: `${Math.max(b.value ?? 0, b.value === null ? 0 : 2) * 0.8}%` }}
              />
            </button>
          );
        })}
      </div>
      <div className="flex">
        {bars.map((b) => (
          <span key={b.key} className="flex-1 truncate text-center text-cap text-sub">
            {b.label}
          </span>
        ))}
      </div>
    </figure>
  );
}

/** 미터 목록: 이름 · 막대 · 숫자, 막대끼리 정렬. 바탕 칸은 같은 색의 옅은 단계. value 는 막대 길이(0–100), 숫자를 % 말고 다른 글자로 쓰려면 text */
export function MeterList({ rows }: { rows: { key: string; label: string; value: number | null; detail: string; text?: string }[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.key} className="grid grid-cols-[4.5rem_1fr_3.5rem] items-center gap-3">
          <span className="text-body">{r.label}</span>
          <span className="h-2 overflow-hidden rounded-full bg-raised" aria-hidden>
            <span className="block h-full rounded-full bg-accent" style={{ width: `${r.value ?? 0}%` }} />
          </span>
          <span className="text-right">
            <span className="num text-lead">{r.text ?? (r.value === null ? "—" : `${r.value}%`)}</span>
            <span className="block text-cap text-sub">{r.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
