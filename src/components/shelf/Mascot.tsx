import { useId } from "react";
import type { Look } from "@/lib/shelf/look.ts";
import { Glasses, Hair, Hat, Hold, Neck, Outfit, line, open, PEN } from "./MascotParts";
import { Curls, Jacket, Trophy } from "./MascotCrew";
import { Cap, Drink, Earrings, HeadBandana, TinyGlasses, Uniform } from "./MascotStaff";

/**
 * 오리지널 마스코트 '콩콩': 동그란 원두 몸, 손으로 그린 듯 살짝 흔들리는 선, 작은 점 눈과 볼.
 * 모든 소품은 같은 200×200 좌표계의 SVG 레이어라 겹치면 바로 미리보기가 된다.
 * 순서: 발 → 몸 → 옷 → 팔 → 얼굴 → 안경 → 목 장식 → 손에 든 것 → 머리 장식 → 모자
 */
const BODY = { light: "var(--roast-light)", medium: "var(--roast-medium)", dark: "var(--roast-dark)" } as const;
const SHAPE = "M100 50 C 141 49, 170 81, 170 120 C 171 158, 141 184, 100 183 C 59 184, 30 159, 30 121 C 29 80, 60 51, 100 50 Z";

/** back = 뒷모습(산책 화면: 거리 안으로 걸어 들어감). 얼굴 · 안경 · 목 장식 · 손에 든 것 · 앞이 보이는 옷(줄무늬 티만 남김)은 앞쪽이라 그리지 않는다 */
export default function Mascot({ look, className, label, back = false }: { look: Look; className?: string; label?: string; back?: boolean }) {
  const id = useId().replace(/:/g, "");
  const body = BODY[look.body];
  const dark = look.body === "dark";
  return (
    <svg viewBox="0 0 200 200" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <filter id={`${id}w`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="2.6" />
        </filter>
        <clipPath id={`${id}b`}>
          <path d={SHAPE} />
        </clipPath>
      </defs>
      <g filter={`url(#${id}w)`}>
        {/* 발 */}
        <ellipse cx="78" cy="183" rx="14" ry="7" fill={body} {...line} />
        <ellipse cx="122" cy="183" rx="14" ry="7" fill={body} {...line} />
        {/* 몸 + 원두 홈 */}
        <path d={SHAPE} fill={body} {...line} />
        <path d="M86 60 C 95 70, 95 83, 88 92" {...open} strokeWidth={2.4} opacity={dark ? 0.7 : 0.45} />
        <path d="M54 92 C 52 104, 53 112, 56 118" stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round" fill="none" opacity={dark ? 0.35 : 0.55} />

        {look.outfit === "jacket-sky" ? <Jacket clip={`url(#${id}b)`} /> : look.outfit === "uniform-ivory" ? <Uniform clip={`url(#${id}b)`} /> : look.outfit && (!back || look.outfit === "stripe") && <Outfit kind={look.outfit} clip={`url(#${id}b)`} />}
        {back && <path d="M100 56 C 92 92, 108 140, 100 180" {...open} strokeWidth={2.6} opacity={dark ? 0.7 : 0.5} />}

        {/* 팔 */}
        <path d="M35 128 C 24 134, 22 147, 31 151" {...open} />
        <path d="M165 128 C 176 134, 178 147, 169 151" {...open} />

        {!back && (
          <>
        {/* 얼굴: 강배전은 눈 둘레를 밝게 해서 표정이 묻히지 않게 */}
        <ellipse cx="70" cy="135" rx="8.5" ry="5" fill="var(--blush)" opacity={dark ? 0.9 : 0.75} />
        <ellipse cx="130" cy="135" rx="8.5" ry="5" fill="var(--blush)" opacity={dark ? 0.9 : 0.75} />
        {dark && (
          <g fill="var(--porcelain)" opacity={0.9}>
            <ellipse cx="82" cy="122" rx="6.6" ry="7.6" />
            <ellipse cx="118" cy="122" rx="6.6" ry="7.6" />
          </g>
        )}
        <ellipse cx="82" cy="122" rx="4.4" ry="5.4" fill={PEN} />
        <ellipse cx="118" cy="122" rx="4.4" ry="5.4" fill={PEN} />
        <circle cx="83.6" cy="120" r="1.4" fill="var(--porcelain)" />
        <circle cx="119.6" cy="120" r="1.4" fill="var(--porcelain)" />
        <path d="M94 134 Q 100 140, 106 134" {...open} strokeWidth={2.8} stroke={dark ? "var(--porcelain)" : PEN} />

        {look.glasses === "tiny" ? <TinyGlasses /> : look.glasses && <Glasses kind={look.glasses} />}
        {look.neck && <Neck kind={look.neck} clip={`url(#${id}b)`} />}
        {look.hold === "trophy" ? <Trophy skin={body} /> : look.hold === "glass" || look.hold === "demi" || look.hold === "togo" || look.hold === "hoatte" ? <Drink kind={look.hold} skin={body} /> : look.hold && <Hold kind={look.hold} skin={body} />}
          </>
        )}
        {look.hair === "curly" ? <Curls /> : look.hair === "earrings" ? <Earrings /> : look.hair && <Hair kind={look.hair} />}
        {look.hat === "cap-ivory" ? <Cap /> : look.hat === "bandana-head" ? <HeadBandana /> : look.hat && <Hat kind={look.hat} />}
      </g>
    </svg>
  );
}
