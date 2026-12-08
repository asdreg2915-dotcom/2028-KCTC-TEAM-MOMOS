import Link from "next/link";
import type { ReactNode } from "react";

/** 머리줄: 왼쪽 진한 사각 뒤로가기 타일, 가운데 모노 라벨, 오른쪽 자리 */
export default function Header({
  back,
  label,
  right,
}: {
  back?: string;
  label?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex h-12 items-center gap-3">
      {back && (
        <Link
          href={back}
          aria-label="뒤로"
          className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-ink text-bg active:opacity-80"
        >
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M10.5 2.5 5 8l5.5 5.5" />
          </svg>
        </Link>
      )}
      {label && <span className="label truncate">[ {label} ]</span>}
      <div className="ml-auto flex shrink-0 items-center gap-2">{right}</div>
    </div>
  );
}

/** 홈 ↔ 캘린더 전환 */
export function Tabs({ active }: { active: "home" | "calendar" }) {
  const tab = (key: typeof active, href: string, text: string) => (
    <Link
      href={href}
      aria-current={active === key ? "page" : undefined}
      className={`font-mono text-sm uppercase tracking-wide ${
        active === key ? "text-ink underline decoration-2 underline-offset-[6px]" : "text-muted"
      }`}
    >
      {text}
    </Link>
  );
  return (
    <nav className="flex items-center gap-4">
      {tab("home", "/", "기록")}
      {tab("calendar", "/calendar", "캘린더")}
    </nav>
  );
}
