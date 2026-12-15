"use client";

import { useEffect, useRef, useState } from "react";
import Mascot from "@/components/shelf/Mascot";
import { type Bean, FILTER_BEANS } from "@/lib/walk/beans";
import { CAFE_MENU, type CafeDrink } from "@/lib/walk/cafeMenu";
import BeanPack from "./BeanPack";
import { STAFF } from "./Staff";

/** 한 글자씩(70ms) 써 내려가는 대사, 누르면 바로 끝까지. 움직임 줄이기면 처음부터 다 보임 */
function useTyped(line: string) {
  const [st, setSt] = useState({ line, n: 0 });
  const n = st.line === line ? st.n : 0;
  useEffect(() => {
    const all = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setSt((p) => {
      const k = p.line === line ? p.n : 0;
      return k >= line.length && p.line === line ? p : { line, n: all ? line.length : k + 1 };
    }), 70);
    return () => clearInterval(id);
  }, [line]);
  return [line.slice(0, n), n >= line.length, () => setSt({ line, n: line.length })] as const;
}

/** 대화 순서: 인사(▼ 눌러 넘김) → 묻기 + 메뉴 → (필터커피면) 원두 안내(▼) → 원두 고르기 → 주문 받음 → 닫힘 */
type Step = "hi" | "menu" | "filterHi" | "filter" | "ok";

/**
 * 바리스타 대화창(2D 온라인 게임의 NPC 대화 관례: 아래 대화 상자 · 위로 솟은 NPC · 이름 탭 · 한 글자씩 대사 · ▼ 눌러 넘기기 · ▶ 고르기).
 * 사용자 요청: 대사가 너무 빨리 지나가고 곧바로 메뉴가 뜸 → 천천히 쓰고, 인사는 눌러야 넘어가며, 고르기 줄은 대사가 끝난 뒤에만.
 * 필터커피 = 지금 숍에서 파는 싱글 오리진(`FILTER_BEANS`) 중 하나로 내림
 */
export default function NpcTalk({ again, onPick, onClose }: { again: boolean; onPick: (d: CafeDrink) => void; onClose: () => void }) {
  const [step, setStep] = useState<Step>("hi");
  const [got, setGot] = useState("");
  const line = {
    hi: again ? "또 오셨네요! 반가워요." : "어서 오세요! 모모스 로스터리 커피바예요.",
    menu: again ? "한 잔 더 드릴까요? 골라 주세요." : "오늘은 뭘로 드릴까요?",
    filterHi: `오늘 필터커피는 싱글 오리진 ${FILTER_BEANS.length}가지 중에 고를 수 있어요.`,
    filter: "어떤 원두로 내려 드릴까요?",
    ok: `${got} 말이죠? 금방 만들어 드릴게요!`,
  }[step];
  const [shown, done, skip] = useTyped(line);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (step !== "ok" || !done) return;
    const id = setTimeout(() => close.current(), 1800);
    return () => clearTimeout(id);
  }, [step, done]);
  const next = step === "hi" ? "menu" : step === "filterHi" ? "filter" : null;
  const tapLine = () => (!done ? skip() : next && setStep(next));
  const pick = (d: CafeDrink) => {
    if (d.id === "filter" && FILTER_BEANS.length) return setStep("filterHi");
    setGot(d.name);
    setStep("ok");
    onPick(d);
  };
  const brew = (b: Bean) => {
    const d = CAFE_MENU.find((x) => x.id === "filter")!;
    setGot(`${b.short} 필터커피`);
    setStep("ok");
    onPick({ ...d, name: `필터커피 · ${b.short}` });
  };
  const row = "talk-choice group flex min-h-11 w-full items-center gap-2 rounded-btn px-2 text-left";
  const cursor = <span className="talk-cursor text-cap text-alt" aria-hidden>▶</span>;
  return (
    <div className="talk-in absolute inset-x-3 bottom-3 flex max-h-full flex-col pt-12" role="dialog" aria-label="바리스타와 대화" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div className="relative flex min-h-0 flex-col gap-3 rounded-card border-2 border-text bg-surface p-4 pt-6">
        <span className="absolute -top-4 left-4 rounded-full bg-text px-4 py-1 text-cap font-bold text-surface">바리스타</span>
        <span className="pointer-events-none absolute -top-16 right-3 size-24" aria-hidden>
          <Mascot look={STAFF} className="size-24" />
        </span>
        <button type="button" className="min-h-11 pr-20 text-left text-body font-semibold" aria-live="polite" onClick={tapLine}>
          {shown}
          {done && next && <span className="talk-next ml-1 text-cap text-sub" aria-label="다음">▼</span>}
        </button>
        {done && step === "menu" && (
          <ul className="fx-rise flex min-h-0 flex-col overflow-y-auto border-t border-line pt-2">
            {CAFE_MENU.map((d) => (
              <li key={d.id}>
                <button type="button" className={row} onClick={() => pick(d)}>
                  {cursor}
                  <span className="size-3 shrink-0 rounded-full border border-text/40" style={{ background: d.color }} aria-hidden />
                  <span className="text-body font-bold whitespace-nowrap">{d.name}</span>
                  {d.note && <span className="min-w-0 truncate text-cap text-sub">{d.note}</span>}
                </button>
              </li>
            ))}
            <li>
              <button type="button" className={`${row} text-body text-sub`} onClick={onClose}>
                {cursor}
                다음에 올게요
              </button>
            </li>
          </ul>
        )}
        {done && step === "filter" && (
          <ul className="fx-rise flex min-h-0 flex-col overflow-y-auto border-t border-line pt-2">
            {FILTER_BEANS.map((b) => (
              <li key={b.idx}>
                <button type="button" className={`${row} py-1`} onClick={() => brew(b)}>
                  {cursor}
                  <BeanPack pack={b.pack} className="w-8 shrink-0" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-body font-bold">{b.short}</span>
                    <span className="truncate text-cap text-sub">{b.notes.join(" · ")}</span>
                  </span>
                </button>
              </li>
            ))}
            <li>
              <button type="button" className={`${row} text-body text-sub`} onClick={() => setStep("menu")}>
                {cursor}
                다른 음료 볼게요
              </button>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}
