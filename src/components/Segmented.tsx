"use client";

/** 한 줄 고르기 (통계 개인/팀 · 세트 수 필터). 화살표 키로도 옮긴다 */
/** strong: 위 단계 탭(개인/팀)은 고른 칸을 잉크로 채워 아래 필터와 구분 */
export default function Segmented<K extends string | number>({ label, items, value, onChange, strong = false }: { label: string; items: { key: K; label: string }[]; value: K; onChange: (k: K) => void; strong?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-1 rounded-btn bg-surface p-1" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((f, i) => (
        <button
          key={f.key}
          type="button"
          role="radio"
          aria-checked={value === f.key}
          tabIndex={value === f.key ? 0 : -1}
          onClick={() => onChange(f.key)}
          onKeyDown={(e) => {
            const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
            if (!step) return;
            e.preventDefault();
            const next = (i + step + items.length) % items.length;
            onChange(items[next].key);
            (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
          }}
          className={`min-h-11 rounded-cell text-body font-semibold ${value === f.key ? (strong ? "bg-accent text-on-accent" : "bg-raised text-text") : "text-sub"}`}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
