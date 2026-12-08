import type { ReactNode } from "react";

/** 펜으로 슥 두른 타원 — 캘린더 일정 메모용 */
export default function HandCircle({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`relative inline-flex items-center justify-center px-2 py-1 ${className}`}>
      <svg
        viewBox="0 0 100 50"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        aria-hidden
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M58 3C80 2 98 11 97 25 96 40 76 48 50 48 24 48 3 40 3 26 3 12 22 3 48 3 62 3 74 5 82 9"
        />
      </svg>
      <span className="relative pen">{children}</span>
    </span>
  );
}
