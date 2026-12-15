"use client";

import Mascot from "@/components/shelf/Mascot";
import { primaryBtn } from "@/components/ui";
import { type Bean, KIND_LABEL, shopUrl, won } from "@/lib/walk/beans";
import BeanPack from "./BeanPack";
import { BONAS, DAS } from "./Staff";

/** 받침 있는 글자면 '이에요', 없으면 '예요' */
const ieyo = (w: string) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? "이에요" : "예요");

/** 직원이 하는 말: 보나스 = 원두 소개, 다스 = 사셰 파나마 소개. 숍 글(이름 · 종류 · 컵 노트 · 무게 · 품절 · 숍 설명)로만 만듦 */
function lineOf(b: Bean | null) {
  if (!b) return "어서 오세요, 보나스예요! 마음에 드는 봉투를 눌러 보시면 하나씩 소개해 드릴게요.";
  const notes = b.notes.slice(0, 3).join(", ");
  if (b.kind === "sachet")
    return `다스예요! 사셰 파나마 Week ${b.week}! ${b.short}${ieyo(b.short)}. 파나마산 커피 100%를 20g 사셰에 담았어요. 컵 노트는 ${notes}. ${b.soldOut ? "아쉽게도 지금은 품절이에요." : "주문하면 차례로 보내 드려요!"}`;
  const kind = KIND_LABEL[b.kind];
  return `${b.short}, ${kind}${ieyo(kind)}. ${notes} 느낌을 찾아보세요.${b.desc ? ` ${b.desc}.` : ""}${b.soldOut ? " 지금은 품절이에요." : ""}`;
}

/**
 * 진열장 아래 말하는 칸(대화창 관례: 이름 탭 + 위로 솟은 직원 + 대사). 봉투를 고르면 종류 · 무게 · 가격 · 컵 노트 + '구매하러 가기'.
 * 사셰 파나마를 고르면 다스(사셰 소개 담당)가 하늘색 워크 재킷 차림으로 튀어나와 한 손엔 주전자 트로피, 한 손은 엄지척 하며 소개(사용자 요청)
 */
export default function ShelfTalk({ pick }: { pick: Bean | null }) {
  const das = pick?.kind === "sachet";
  return (
    <div className="relative shrink-0 pt-10">
      <div key={das ? "das" : "bonas"} className={`fx-rise absolute right-3 z-10 ${das ? "-top-16" : "-top-6"}`} aria-hidden>
        <Mascot look={das ? DAS : BONAS} className={das ? "size-28" : "size-20"} />
      </div>
      <div className="relative flex flex-col gap-2 rounded-card border-2 border-text bg-surface p-4 pt-5">
        <span className="absolute -top-4 left-4 rounded-full bg-text px-4 py-1 text-cap font-bold text-surface">{das ? "다스" : "보나스"}</span>
        <p key={pick?.idx ?? 0} className="fx-rise pr-20 text-body" aria-live="polite">{lineOf(pick)}</p>
        {pick && (
          <>
            <div className="flex items-start gap-3 border-t border-line pt-2">
              <BeanPack pack={pick.pack} className="w-12 shrink-0" />
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-cap font-bold text-alt">{KIND_LABEL[pick.kind]}</span>
                <p className="text-body font-bold">{pick.name}</p>
                <p className="text-cap text-sub">
                  {pick.sizes.join(" · ")} · {won(pick.price)}~
                </p>
              </div>
            </div>
            <ul className="flex flex-wrap gap-1" aria-label="컵 노트">
              {pick.notes.map((n) => (
                <li key={n} className="rounded-full bg-raised px-2 py-0.5 text-cap whitespace-nowrap">{n}</li>
              ))}
            </ul>
            {pick.soldOut ? (
              <span className={`${primaryBtn} opacity-40`} aria-disabled>품절이에요</span>
            ) : (
              <a className={primaryBtn} href={shopUrl(pick)} target="_blank" rel="noopener noreferrer">구매하러 가기 ↗</a>
            )}
          </>
        )}
      </div>
    </div>
  );
}
