"use client";

import { useEffect, useState } from "react";
import Mascot from "@/components/shelf/Mascot";
import { type Bean, FILTER_BEANS } from "@/lib/walk/beans";
import { CAFE_MENU, type CafeDrink } from "@/lib/walk/cafeMenu";
import BeanPack from "./BeanPack";
import { DES } from "./Staff";

/** 한 글자씩(35ms) 써 내려가는 대사, 누르면 바로 끝까지. 움직임 줄이기면 처음부터 다 보임.
 * settled = 대사가 다 나오고 PAUSE_MS 가 지남(고르기 줄은 그때 뜸, 사용자 요청: 멘트 후 좀 있다가 메뉴) */
const PAUSE_MS = 1000;
function useTyped(line: string) {
  const [st, setSt] = useState({ line, n: 0 });
  const n = st.line === line ? st.n : 0;
  useEffect(() => {
    const all = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setSt((p) => {
      const k = p.line === line ? p.n : 0;
      return k >= line.length && p.line === line ? p : { line, n: all ? line.length : k + 1 };
    }), 35);
    return () => clearInterval(id);
  }, [line]);
  const done = n >= line.length;
  const [calm, setCalm] = useState("");
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setCalm(line), PAUSE_MS);
    return () => clearTimeout(id);
  }, [done, line]);
  return [line.slice(0, n), done, calm === line && done, () => setSt({ line, n: line.length })] as const;
}

/** 대화 순서: 인사(▼) → 묻기 + 메뉴 → (필터커피면) 원두 안내(▼) → 원두 고르기 → 매장 · 포장 → 주문 받음(▼ 눌러 닫음) */
type Step = "hi" | "menu" | "filterHi" | "filter" | "where" | "ok";

/**
 * 주문 대화창(주문받는 데스, 2D 온라인 게임의 NPC 대화 관례: 아래 대화 상자 · 위로 솟은 NPC · 이름 탭 · 한 글자씩 대사 · ▼ 눌러 넘기기 · ▶ 고르기).
 * 사용자 요청: 대사는 보통 빠르기, 인사는 눌러야 넘어가며, 고르기 줄은 대사가 끝나고 잠깐(PAUSE_MS) 뒤에. 매장에서 마실지 포장할지 물음.
 * 필터커피 = 지금 숍에서 파는 싱글 오리진(`FILTER_BEANS`) 중 하나로 내림
 */
export default function NpcTalk({ again, onPick, onClose }: { again: boolean; onPick: (d: CafeDrink) => void; onClose: () => void }) {
  const [step, setStep] = useState<Step>("hi");
  const [got, setGot] = useState<CafeDrink | null>(null);
  const line = {
    hi: again ? "또 오셨네요! 반가워요." : "어서 오세요! 모모스커피 영도점이에요.",
    menu: again ? "한 잔 더 드릴까요? 골라 주세요." : "오늘은 뭘로 드릴까요?",
    filterHi: `오늘 필터커피는 싱글 오리진 ${FILTER_BEANS.length}가지 중에 고를 수 있어요.`,
    filter: "어떤 원두로 내려 드릴까요?",
    where: `${got?.name} 좋아요. 매장에서 드시고 가세요, 포장해 드릴까요?`,
    ok: got?.togo ? "포장으로 금방 만들어 드릴게요! 다 되면 불러 드릴게요." : "자리에서 드시는 걸로 금방 만들어 드릴게요! 다 되면 불러 드릴게요.",
  }[step];
  const [shown, done, settled, skip] = useTyped(line);
  const next = step === "hi" ? "menu" : step === "filterHi" ? "filter" : null;
  const tapLine = () => (!done ? skip() : next ? setStep(next) : step === "ok" && onClose());
  const pick = (d: CafeDrink) => {
    if (d.id === "filter" && FILTER_BEANS.length) return setStep("filterHi");
    setGot(d);
    setStep("where");
  };
  const brew = (b: Bean) => {
    const d = CAFE_MENU.find((x) => x.id === "filter")!;
    setGot({ ...d, name: `필터커피 · ${b.short}` });
    setStep("where");
  };
  const where = (togo: boolean) => {
    if (!got) return;
    const d = { ...got, togo };
    setGot(d);
    setStep("ok");
    onPick(d);
  };
  const row = "talk-choice group flex min-h-11 w-full items-center gap-2 rounded-btn px-2 text-left";
  const cursor = <span className="talk-cursor text-cap text-alt" aria-hidden>▶</span>;
  return (
    <div className="talk-in absolute inset-x-3 bottom-3 flex max-h-full flex-col pt-12" role="dialog" aria-label="데스와 대화" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div className="relative flex min-h-0 flex-col gap-3 rounded-card border-2 border-text bg-surface p-4 pt-6">
        <span className="absolute -top-4 left-4 rounded-full bg-text px-4 py-1 text-cap font-bold text-surface">데스</span>
        <span className="pointer-events-none absolute -top-16 right-3 size-24" aria-hidden>
          <Mascot look={DES} className="size-24" />
        </span>
        <button type="button" className="min-h-11 pr-20 text-left text-body font-semibold" aria-live="polite" onClick={tapLine}>
          {shown}
          {done && (next || step === "ok") && <span className="talk-next ml-1 text-cap text-sub" aria-label={next ? "다음" : "닫기"}>▼</span>}
        </button>
        {settled && step === "menu" && (
          <ul className="fx-rise flex min-h-0 flex-col overflow-y-auto border-t border-line pt-2">
            {CAFE_MENU.map((d) => (
              <li key={d.id}>
                <button type="button" className={row} onClick={() => pick(d)}>
                  {cursor}
                  <span className="size-3 shrink-0 rounded-full border border-text/40" style={{ background: d.color }} aria-hidden />
                  <span className="flex min-w-0 flex-col py-1">
                    <span className="text-body font-bold whitespace-nowrap">{d.name}</span>
                    {d.note && <span className="text-cap text-sub">{d.note}</span>}
                  </span>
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
        {settled && step === "where" && (
          <ul className="fx-rise flex flex-col border-t border-line pt-2">
            {[["매장에서 마실게요", false], ["포장해 주세요", true]].map(([t, togo]) => (
              <li key={String(togo)}>
                <button type="button" className={`${row} text-body font-bold`} onClick={() => where(togo as boolean)}>
                  {cursor}
                  {t}
                </button>
              </li>
            ))}
          </ul>
        )}
        {settled && step === "filter" && (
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
