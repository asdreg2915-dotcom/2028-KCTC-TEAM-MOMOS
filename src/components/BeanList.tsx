/** 문제 원두 A · B · C … (통계의 세션별 비교 · 오답률이 높았던 세션 공용). 글자 칸은 잉크, 이름은 굵게 */
export default function BeanList({ beans }: { beans: string[] }) {
  return (
    <>
      <h4 className="label">문제 원두{beans.length ? ` ${beans.length}종` : ""}</h4>
      {beans.length ? (
        <ul className="mt-2 flex flex-col gap-2">
          {beans.map((b, i) => (
            <li key={b} className="flex items-center gap-2">
              <span className="num flex size-7 shrink-0 items-center justify-center rounded-cell bg-accent text-body text-on-accent">{String.fromCharCode(65 + (i % 26))}</span>
              <span className="min-w-0 text-body font-bold">{b}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-body text-sub">적힌 원두가 없어요.</p>
      )}
    </>
  );
}
