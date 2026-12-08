import type { ReactNode } from "react";
import type { Session } from "@/lib/types";

/** 스펙 카드 옆구리의 반원 홈 + 가는 선 (Eeios 카드). 부모의 좌우 패딩(px)을 넘겨준다 */
export function Notch({ pad = 20 }: { pad?: number }) {
  return (
    <div className="relative" aria-hidden>
      <i className="absolute top-1/2 size-6 -translate-y-1/2 rounded-full bg-frame" style={{ left: -pad - 12 }} />
      <i className="absolute top-1/2 size-6 -translate-y-1/2 rounded-full bg-frame" style={{ right: -pad - 12 }} />
      <div className="mx-1 h-0 border-t border-ink/15" />
    </div>
  );
}

/** 진행 슬라이더: 가는 선 위 점 하나 (Eeios 카드) */
export function Track({ value }: { value: number }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative h-3" aria-hidden>
      <div className="absolute inset-x-0 top-1/2 h-px bg-ink/40" />
      <i className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" style={{ left: `${4 + v * 92}%` }} />
    </div>
  );
}

/** 답안지 축소판: 세트×3 커핑볼. O는 채워진 점, 채점되면 초록/빨강 */
export function MiniSheet({ session, size = 7 }: { session: Session; size?: number }) {
  return (
    <span className="inline-grid grid-flow-col grid-rows-3 gap-[3px]" aria-hidden>
      {session.sets.flatMap((set, si) =>
        [0, 1, 2].map((c) => {
          const isPick = set.pick === c;
          const graded = set.answer !== null;
          const color = !isPick
            ? "bg-cup"
            : !graded
              ? "bg-ink"
              : set.answer === c
                ? "bg-ok"
                : "bg-bad";
          const answerRing = graded && set.answer === c && !isPick ? "ring-[1.5px] ring-ok" : "";
          return (
            <i
              key={`${si}-${c}`}
              className={`block rounded-full border border-ink/25 ${color} ${answerRing}`}
              style={{ width: size, height: size }}
            />
          );
        }),
      )}
    </span>
  );
}

/** 폴라로이드: 흰 테두리 사진 + 파일명 캡션 */
export function Polaroid({ children, caption, sub }: { children: ReactNode; caption: string; sub?: ReactNode }) {
  return (
    <figure className="flex flex-col items-center gap-2">
      <div className="w-full bg-paper p-2 shadow-[0_1px_4px_rgba(0,0,0,0.18)]">
        <div className="flex aspect-square items-center justify-center bg-fog-in">{children}</div>
      </div>
      <figcaption className="flex w-full items-baseline justify-between gap-2 font-mono text-[11px] text-ink">
        <span className="truncate">{caption}</span>
        {sub}
      </figcaption>
    </figure>
  );
}

/** 페리윙클 말풍선 (메뉴·안내) */
export function Bubble({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-[22px] bg-accent px-5 py-4 text-ink shadow-lg ${className}`}>
      <i className="absolute -top-2 right-6 size-4 rotate-45 rounded-[3px] bg-accent" aria-hidden />
      {children}
    </div>
  );
}

/** 파일명 캡션: 1208_8SET.jpg */
export const fileName = (s: Session) => `${s.date.slice(5).replace("-", "")}_${s.setCount}SET.jpg`;
