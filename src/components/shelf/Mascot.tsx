import { useId } from "react";
import type { Look } from "@/lib/shelf/store";

/**
 * 오리지널 마스코트 '콩콩': 동그란 원두 몸, 손으로 그린 듯 살짝 흔들리는 선, 작은 점 눈과 볼.
 * 모든 소품은 같은 200×200 좌표계의 SVG 레이어라 겹치면 바로 미리보기가 된다.
 * 순서: 발 → 몸 → 앞치마 → 팔 → 얼굴 → 안경 → 리본 → 베레모
 */
const BODY = { latte: "var(--bean-latte)", mocha: "var(--bean-mocha)", cream: "var(--bean-cream)" } as const;
const PEN = "var(--pen)";
const SHAPE = "M100 50 C 141 49, 170 81, 170 120 C 171 158, 141 184, 100 183 C 59 184, 30 159, 30 121 C 29 80, 60 51, 100 50 Z";
const line = { stroke: PEN, strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const open = { ...line, fill: "none" };

export default function Mascot({ look, className, label }: { look: Look; className?: string; label?: string }) {
  const id = useId().replace(/:/g, "");
  const body = BODY[look.body];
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
        <path d="M86 60 C 95 70, 95 83, 88 92" {...open} strokeWidth={2.4} opacity={0.45} />
        <path d="M54 92 C 52 104, 53 112, 56 118" stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.55} />

        {look.apron && <Apron kind={look.apron} clip={`url(#${id}b)`} />}

        {/* 팔 */}
        <path d="M35 128 C 24 134, 22 147, 31 151" {...open} />
        <path d="M165 128 C 176 134, 178 147, 169 151" {...open} />

        {/* 얼굴 */}
        <ellipse cx="70" cy="135" rx="8.5" ry="5" fill="var(--blush)" opacity={0.75} />
        <ellipse cx="130" cy="135" rx="8.5" ry="5" fill="var(--blush)" opacity={0.75} />
        <ellipse cx="82" cy="122" rx="4.4" ry="5.4" fill={PEN} />
        <ellipse cx="118" cy="122" rx="4.4" ry="5.4" fill={PEN} />
        <circle cx="83.6" cy="120" r="1.4" fill="var(--porcelain)" />
        <circle cx="119.6" cy="120" r="1.4" fill="var(--porcelain)" />
        <path d="M94 134 Q 100 140, 106 134" {...open} strokeWidth={2.8} />

        {look.glasses === "round" && (
          <g {...line} strokeWidth={2.6}>
            <circle cx="82" cy="122" r="11.5" fill="var(--porcelain)" fillOpacity={0.18} />
            <circle cx="118" cy="122" r="11.5" fill="var(--porcelain)" fillOpacity={0.18} />
            <path d="M93.5 120 Q 100 116, 106.5 120 M70.5 119 L 58 114 M129.5 119 L 142 114" fill="none" />
          </g>
        )}
        {look.glasses === "square" && (
          <g {...line} strokeWidth={2.6}>
            <rect x="69" y="112" width="26" height="20" rx="5" fill="var(--porcelain)" fillOpacity={0.18} />
            <rect x="105" y="112" width="26" height="20" rx="5" fill="var(--porcelain)" fillOpacity={0.18} />
            <path d="M95 119 Q 100 116, 105 119 M69 118 L 57 114 M131 118 L 143 114" fill="none" />
          </g>
        )}

        {look.ribbon && (
          <g {...line} fill={look.ribbon === "coral" ? "var(--ribbon-coral)" : "var(--ribbon-mint)"} strokeWidth={2.6}>
            <path d="M150 82 C 137 68, 126 80, 132 90 C 136 95, 145 89, 150 82 Z" />
            <path d="M150 82 C 161 66, 174 74, 169 86 C 166 92, 156 89, 150 82 Z" />
            <path d="M148 86 L 141 100 M153 86 L 161 98" fill="none" />
            <circle cx="150" cy="83" r="5" />
          </g>
        )}

        {look.beret && (
          <g {...line}>
            <path
              d="M52 74 C 54 51, 90 38, 120 42 C 147 46, 158 60, 151 73 C 131 82, 74 84, 52 74 Z"
              fill={look.beret === "oat" ? "var(--beret-oat)" : "var(--beret-berry)"}
            />
            <path d="M57 73 C 80 80, 128 79, 148 71" strokeWidth={2.2} opacity={0.5} />
            <path d="M108 42 C 108 36, 111 33, 115 32" fill="none" />
          </g>
        )}
      </g>
    </svg>
  );
}

function Apron({ kind, clip }: { kind: "denim" | "linen"; clip: string }) {
  const fill = kind === "denim" ? "var(--apron-denim)" : "var(--apron-linen)";
  return (
    <g>
      <path d="M72 147 C 60 142, 48 136, 38 127 M128 147 C 140 142, 152 136, 162 127" {...open} strokeWidth={2.6} />
      <g clipPath={clip}>
        <path d="M70 146 L 130 146 C 132 162, 140 172, 160 176 L 160 200 L 40 200 L 40 176 C 60 172, 68 162, 70 146 Z" fill={fill} {...line} />
        <path d="M74 152 L 126 152" stroke="var(--porcelain)" strokeWidth={1.6} strokeDasharray="3 4" opacity={0.7} />
        <rect x="89" y="160" width="22" height="13" rx="3" {...open} strokeWidth={2.2} />
      </g>
    </g>
  );
}
