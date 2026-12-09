import { useId } from "react";
import type { CupId } from "@/lib/shelf/types.ts";
import { GOALS } from "@/lib/shelf/goals.ts";
import CupMaker from "./CupMaker";
import { BlackBowl, BrassCup, IndigoYunomi, RattanGlass, StripeBowl } from "./CupsMore";

const ARTS = new Map(GOALS.filter((g) => g.art).map((g) => [g.id, g.art!]));

/**
 * 수집용 컵 50종: 1~5번째는 여기, 6~10번째는 CupsMore.tsx (손그림), 11~50번째는 CupMaker(조합). 같은 그림의 색만 바꾸지 않는다: 몸통 실루엣 · 손잡이 · 무늬 · 재질이 모두 다르다.
 * 100×100, 바닥선 y=95 에 맞춰 선반 위에 같은 높이로 선다.
 */
const ln = { stroke: "var(--pen)", strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const open = { ...ln, fill: "none" };

export default function Cup({ id, className }: { id: CupId; className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {id === "check-espresso" && <Espresso uid={uid} />}
      {id === "petal-mug" && <PetalMug />}
      {id === "star-teacup" && <StarTeacup />}
      {id === "cherry-cup" && <CherryCup />}
      {id === "mint-glass" && <MintGlass />}
      {id === "brass-cup" && <BrassCup uid={uid} />}
      {id === "stripe-bowl" && <StripeBowl uid={uid} />}
      {id === "rattan-glass" && <RattanGlass uid={uid} />}
      {id === "indigo-yunomi" && <IndigoYunomi />}
      {id === "black-bowl" && <BlackBowl />}
      {ARTS.has(id) && <CupMaker art={ARTS.get(id)!} uid={uid} />}
    </svg>
  );
}

/** 작은 체크 에스프레소 잔: 낮은 데미타스 · 작은 고리 손잡이 · 깅엄 체크 · 백자 */
function Espresso({ uid }: { uid: string }) {
  const body = "M31 63 L 69 63 C 68 80, 62 91, 50 93 C 38 91, 32 80, 31 63 Z";
  return (
    <g>
      <defs>
        <pattern id={`${uid}c`} width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="3.5" fill="var(--espresso)" opacity={0.28} />
          <rect width="3.5" height="7" fill="var(--espresso)" opacity={0.28} />
        </pattern>
        <clipPath id={`${uid}k`}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d="M68 68 C 80 66, 80 82, 66 81" fill="none" stroke="var(--porcelain)" strokeWidth={5} strokeLinecap="round" />
      <path d="M68 68 C 80 66, 80 82, 66 81" {...open} />
      <path d={body} fill="var(--porcelain)" {...ln} />
      <rect x="20" y="60" width="60" height="40" fill={`url(#${uid}c)`} clipPath={`url(#${uid}k)`} />
      <path d={body} {...open} />
      <ellipse cx="50" cy="63" rx="19" ry="3.6" fill="var(--espresso)" {...ln} />
      <path d="M42 93 L 43 95 L 57 95 L 58 93" fill="var(--porcelain)" {...ln} />
    </g>
  );
}

/** 버터 옐로 꽃잎 머그: 물결 꽃잎 테두리 · 볼록한 몸 · 두툼한 D 손잡이 · 꽃잎 결 · 유약 광택 */
function PetalMug() {
  return (
    <g>
      <path d="M73 52 C 93 52, 93 84, 71 84" fill="none" stroke="var(--butter-deep)" strokeWidth={9} strokeLinecap="round" />
      <path d="M73 47.5 C 97 47, 98 89, 70 88.5 M73 56.5 C 87 57, 87 79, 72 79.5" {...open} />
      <path d="M26 44 Q 32 37, 38 44 Q 44 37, 50 44 Q 56 37, 62 44 Q 68 37, 74 44 C 78 64, 76 84, 66 95 L 34 95 C 24 84, 22 64, 26 44 Z" fill="var(--butter)" {...ln} />
      <path d="M38 44 C 35 62, 37 82, 42 95 M50 44 L 50 95 M62 44 C 65 62, 63 82, 58 95" {...open} strokeWidth={1.4} opacity={0.45} />
      <path d="M31 52 C 29 64, 30 74, 33 82" fill="none" stroke="var(--porcelain)" strokeWidth={3} strokeLinecap="round" opacity={0.75} />
    </g>
  );
}

/** 하늘색 별무늬 찻잔과 받침: 넓고 얕은 잔 · 가늘게 말린 손잡이 · 흰 별 · 받침 접시 */
function StarTeacup() {
  const star = (x: number, y: number, r: number) =>
    `M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`;
  return (
    <g>
      <ellipse cx="50" cy="91" rx="38" ry="6.5" fill="var(--sky)" {...ln} />
      <ellipse cx="50" cy="90" rx="22" ry="3" fill="none" stroke="var(--sky-deep)" strokeWidth={1.4} />
      <path d="M77 66 C 90 61, 93 77, 80 79 C 76 79.5, 75 74.5, 79 73.5" fill="none" stroke="var(--sky)" strokeWidth={4.5} strokeLinecap="round" />
      <path d="M77 66 C 90 61, 93 77, 80 79 C 76 79.5, 75 74.5, 79 73.5" {...open} strokeWidth={1.4} />
      <path d="M21 62 C 23 80, 35 88, 50 88 C 65 88, 77 80, 79 62 Z" fill="var(--sky)" {...ln} />
      <path d={`${star(35, 72, 4.5)} ${star(52, 79, 3.6)} ${star(66, 70, 4.2)} ${star(46, 68, 2.6)}`} fill="var(--porcelain)" />
      <ellipse cx="50" cy="62" rx="29" ry="5" fill="var(--porcelain)" {...ln} />
    </g>
  );
}

/** 체리 레드 손잡이 컵: 곧은 원통 · 크고 빨간 고리 손잡이 · 빨간 테 · 체리 한 쌍 · 법랑 */
function CherryCup() {
  return (
    <g>
      <path d="M67 40 C 91 38, 92 79, 66 80" fill="none" stroke="var(--cherry)" strokeWidth={9} strokeLinecap="round" />
      <path d="M67 35.5 C 96 33, 98 84, 66 84.5 M67 44.5 C 85 43.5, 86 74, 66 75.5" {...open} />
      <path d="M32 30 L 68 30 L 67 93 C 60 96, 40 96, 33 93 Z" fill="var(--porcelain)" {...ln} />
      <path d="M32 30 L 68 30 L 67.8 37 L 32.2 37 Z" fill="var(--cherry)" {...ln} />
      <path d="M45 62 Q 48 50, 56 47 M53 64 Q 53 53, 56 47" {...open} strokeWidth={1.6} />
      <path d="M56 47 Q 62 44, 63 49 Q 58 51, 56 47 Z" fill="var(--ribbon-mint)" {...ln} strokeWidth={1.2} />
      <circle cx="44.5" cy="65" r="4.6" fill="var(--cherry)" {...ln} strokeWidth={1.6} />
      <circle cx="53.5" cy="67" r="4.6" fill="var(--cherry)" {...ln} strokeWidth={1.6} />
      <path d="M37 42 L 37 86" stroke="var(--ivory-deep)" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** 투명 민트 유리컵: 손잡이 없는 텀블러 · 세로 면 · 두꺼운 바닥 · 비치는 물 */
function MintGlass() {
  return (
    <g>
      <path d="M29 33 L 71 33 L 65.5 95 L 34.5 95 Z" fill="var(--mint-glass)" fillOpacity={0.38} {...ln} />
      <path d="M31.4 58 L 68.6 58 L 65.8 88 L 34.2 88 Z" fill="var(--mint-glass)" fillOpacity={0.5} />
      <path d="M34.2 87 L 65.8 87 L 65.5 95 L 34.5 95 Z" fill="var(--mint-glass)" fillOpacity={0.85} {...ln} strokeWidth={1.6} />
      <path d="M40 36 L 42 86 M50 36 L 50 86 M60 36 L 58 86" stroke="var(--porcelain)" strokeWidth={1.4} opacity={0.6} />
      <path d="M33 38 L 36.5 84" stroke="var(--porcelain)" strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />
      <ellipse cx="50" cy="33" rx="21" ry="3.4" fill="var(--porcelain)" fillOpacity={0.5} {...ln} />
      <ellipse cx="50" cy="58" rx="18.6" ry="2.6" fill="var(--mint-glass)" stroke="var(--pen)" strokeWidth={1} strokeOpacity={0.35} />
    </g>
  );
}
