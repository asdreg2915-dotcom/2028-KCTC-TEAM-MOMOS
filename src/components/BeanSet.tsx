import { card } from "./ui";

/** 문제 원두 보기 전용 (공유 화면): 세션 전체 목록 (8세트 통틀어 N종) = POT A, B, C … 적는 칸은 BeanSheetEditor */
export default function BeanSet({ beans }: { beans: string[] }) {
  return (
    <section className={card}>
      <div className="flex items-baseline justify-between">
        <h2 className="label">문제 원두</h2>
        <span className="text-body text-sub">
          <b className="num text-lead text-text">{beans.length}</b>종
        </span>
      </div>
      {beans.length > 0 ? (
        <ul className="flex flex-col">
          {beans.map((b, i) => (
            <li key={b} className="flex min-h-12 items-center gap-3 border-t border-line first:border-0">
              <span className="num flex size-8 shrink-0 items-center justify-center rounded-cell bg-raised text-lead">{String.fromCharCode(65 + (i % 26))}</span>
              <span className="min-w-0 flex-1 text-body font-semibold">{b}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-body text-sub">적힌 원두가 없어요.</p>
      )}
    </section>
  );
}
